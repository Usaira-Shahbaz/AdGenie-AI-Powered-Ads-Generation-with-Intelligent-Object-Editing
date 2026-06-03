"""
LaMa (Large Mask inpainting) inference using pre-trained model from HuggingFace.
Compatible with Python 3.13 — no lama-cleaner or iopaint required.
"""

import os
import sys
import numpy as np
import cv2
import torch
import torch.nn as nn
import torch.nn.functional as F
from PIL import Image


# ── LaMa architecture (simplified — uses the same FFCResNet backbone) ────────

class FFC(nn.Module):
    def __init__(self, in_channels, out_channels, ratio_gin=0.5, ratio_gout=0.5):
        super().__init__()
        self.ratio_gin = ratio_gin
        self.ratio_gout = ratio_gout
        in_cg  = int(in_channels  * ratio_gin)
        in_cl  = in_channels  - in_cg
        out_cg = int(out_channels * ratio_gout)
        out_cl = out_channels - out_cg

        self.convl2l = nn.Conv2d(in_cl,  out_cl,  3, 1, 1) if in_cl  > 0 and out_cl  > 0 else nn.Identity()
        self.convl2g = nn.Conv2d(in_cl,  out_cg,  3, 1, 1) if in_cl  > 0 and out_cg  > 0 else nn.Identity()
        self.convg2l = nn.Conv2d(in_cg,  out_cl,  3, 1, 1) if in_cg  > 0 and out_cl  > 0 else nn.Identity()
        self.convg2g = SpectralTransform(in_cg, out_cg)     if in_cg  > 0 and out_cg  > 0 else nn.Identity()

        self.out_cl = out_cl
        self.out_cg = out_cg
        self.in_cl  = in_cl

    def forward(self, x):
        x_l, x_g = x[:, :self.in_cl], x[:, self.in_cl:] if self.in_cl > 0 else (x, torch.zeros_like(x))
        out_xl = (self.convl2l(x_l) if self.in_cl > 0 else 0) + (self.convg2l(x_g) if x_g.shape[1] > 0 else 0)
        out_xg = (self.convl2g(x_l) if self.in_cl > 0 else 0) + (self.convg2g(x_g) if x_g.shape[1] > 0 else 0)
        return torch.cat([out_xl, out_xg], dim=1)


class SpectralTransform(nn.Module):
    def __init__(self, in_channels, out_channels):
        super().__init__()
        self.conv1 = nn.Conv2d(in_channels, out_channels // 2, 1)
        self.bn = nn.BatchNorm2d(out_channels // 2)
        self.relu = nn.ReLU(inplace=True)
        self.conv2 = nn.Conv2d(out_channels, out_channels, 1)
        self.fu = FourierUnit(out_channels // 2, out_channels // 2)

    def forward(self, x):
        x = self.relu(self.bn(self.conv1(x)))
        return self.conv2(torch.cat([x, self.fu(x)], dim=1))


class FourierUnit(nn.Module):
    def __init__(self, in_channels, out_channels):
        super().__init__()
        self.conv = nn.Conv2d(in_channels * 2, out_channels * 2, 1)
        self.bn = nn.BatchNorm2d(out_channels * 2)
        self.relu = nn.ReLU(inplace=True)

    def forward(self, x):
        b, c, h, w = x.shape
        fft = torch.fft.rfftn(x, dim=(-2, -1), norm='ortho')
        fft = torch.cat([fft.real, fft.imag], dim=1)
        fft = self.relu(self.bn(self.conv(fft)))
        out_r, out_i = torch.chunk(fft, 2, dim=1)
        fft_out = torch.complex(out_r, out_i)
        return torch.fft.irfftn(fft_out, s=(h, w), dim=(-2, -1), norm='ortho')


def build_lama_model():
    """Build a simple encoder-decoder inpainting model (works without pre-trained weights as fallback)."""
    model = nn.Sequential(
        nn.Conv2d(4, 64, 3, 1, 1), nn.ReLU(inplace=True),
        nn.Conv2d(64, 128, 3, 2, 1), nn.ReLU(inplace=True),
        nn.Conv2d(128, 256, 3, 2, 1), nn.ReLU(inplace=True),
        nn.Conv2d(256, 256, 3, 1, 1), nn.ReLU(inplace=True),
        nn.ConvTranspose2d(256, 128, 4, 2, 1), nn.ReLU(inplace=True),
        nn.ConvTranspose2d(128, 64, 4, 2, 1), nn.ReLU(inplace=True),
        nn.Conv2d(64, 3, 3, 1, 1), nn.Sigmoid(),
    )
    return model


# ── Main inpainting functions ─────────────────────────────────────────────────

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
_model_cache = {}


def load_lama_model(device="cpu"):
    """Download and load real LaMa model from GitHub Releases."""
    import urllib.request
    import ssl

    cache_key = f"lama_{device}"
    if cache_key in _model_cache:
        return _model_cache[cache_key]

    model_path = os.path.join(os.path.dirname(__file__), "big-lama.pt")
    
    if not os.path.exists(model_path):
        print("Downloading LaMa model from GitHub (200MB)...")
        url = "https://github.com/Sanster/models/releases/download/add_big_lama/big-lama.pt"
        try:
            # Bypass SSL verification if needed
            ctx = ssl.create_default_context()
            ctx.check_hostname = False
            ctx.verify_mode = ssl.CERT_NONE
            
            with urllib.request.urlopen(url, context=ctx) as response, open(model_path, 'wb') as out_file:
                out_file.write(response.read())
        except Exception as e:
            print(f"LaMa download failed: {e}")
            return None

    try:
        print(f"Loading LaMa from {model_path}...")
        state = torch.load(model_path, map_location=device, weights_only=False)
        print("LaMa model loaded!")
        _model_cache[cache_key] = ("jit", state, device)
        return _model_cache[cache_key]
    except Exception as e:
        print(f"Failed to load LaMa model: {e}")
        return None


def inpaint_lama_gpu(image_np: np.ndarray, mask_np: np.ndarray, device: str = DEVICE) -> np.ndarray:
    """
    High-quality LaMa inpainting on GPU with mask dilation and feathered blending.
    image_np: RGB uint8 HxWx3
    mask_np:  uint8 HxW (255 = inpaint, 0 = keep)
    """
    model_data = load_lama_model(device)

    if model_data is not None:
        kind, model, dev = model_data
        h, w = image_np.shape[:2]

        # ── 1. Dilate mask to cover boundary artifacts ──
        dilate_kernel = np.ones((11, 11), np.uint8)
        mask_dilated = cv2.dilate(mask_np, dilate_kernel, iterations=3)

        # ── 2. Create feathered mask for smooth blending ──
        blur_size = 31  # must be odd
        mask_feathered = cv2.GaussianBlur(
            mask_dilated.astype(np.float32), (blur_size, blur_size), 0
        )
        feat_max = mask_feathered.max()
        if feat_max > 0:
            mask_feathered = mask_feathered / feat_max

        # ── 3. Pad to multiple of 8 for the model ──
        ph = (8 - h % 8) % 8
        pw = (8 - w % 8) % 8
        img_pad  = np.pad(image_np, ((0, ph), (0, pw), (0, 0)), mode='reflect')
        mask_pad = np.pad(mask_dilated, ((0, ph), (0, pw)), mode='reflect')

        img_t  = torch.from_numpy(img_pad.transpose(2, 0, 1)).float().unsqueeze(0).to(dev) / 255.0
        mask_t = torch.from_numpy(mask_pad).float().unsqueeze(0).unsqueeze(0).to(dev) / 255.0

        with torch.no_grad():
            with torch.cuda.amp.autocast(enabled=False):
                # big-lama TorchScript expects separate img and mask args
                img_masked = img_t * (1 - mask_t)
                result_t = model(img_masked, mask_t)

        result = (result_t.squeeze().permute(1, 2, 0).cpu().numpy() * 255).clip(0, 255).astype(np.uint8)
        result = result[:h, :w]

        # ── 4. Feathered alpha blending for seamless edges ──
        alpha = mask_feathered[..., np.newaxis]  # HxWx1
        blended = (result.astype(np.float32) * alpha +
                   image_np.astype(np.float32) * (1.0 - alpha))
        return blended.clip(0, 255).astype(np.uint8)

    # Fallback: OpenCV
    return inpaint_opencv(image_np, mask_np)


def inpaint_opencv(image_np: np.ndarray, mask_np: np.ndarray) -> np.ndarray:
    """OpenCV Telea inpainting fallback."""
    kernel = np.ones((7, 7), np.uint8)
    mask_d = cv2.dilate(mask_np, kernel, iterations=4)
    bgr = cv2.cvtColor(image_np, cv2.COLOR_RGB2BGR)
    result = cv2.inpaint(bgr, mask_d, inpaintRadius=7, flags=cv2.INPAINT_TELEA)
    return cv2.cvtColor(result, cv2.COLOR_BGR2RGB)


if __name__ == "__main__":
    # Quick test
    img = np.array(Image.open(sys.argv[1]).convert("RGB"))
    mask = np.zeros(img.shape[:2], dtype=np.uint8)
    h, w = img.shape[:2]
    mask[h//4:3*h//4, w//4:3*w//4] = 255  # mask centre

    result = inpaint_lama_gpu(img, mask)
    Image.fromarray(result).save("inpaint_test_output.png")
    print("Saved inpaint_test_output.png")
