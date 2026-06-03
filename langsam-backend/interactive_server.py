import os
import base64
import traceback
from io import BytesIO

import cv2
import numpy as np
from PIL import Image
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from lang_sam import LangSAM
from lang_sam.models.utils import DEVICE as SAM_DEVICE

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    import torch
    return {
        "status": "ok",
        "cuda": torch.cuda.is_available(),
        "device": torch.cuda.get_device_name(0) if torch.cuda.is_available() else "cpu"
    }


# ── Load LangSAM ─────────────────────────────────────────────────────────────
print(f"Loading LangSAM on {SAM_DEVICE}...")
seg_model = LangSAM(sam_type="sam2.1_hiera_small", device=SAM_DEVICE)
print("LangSAM ready.")


# ── Load inpainting ────────────────────────────────────────────────────────────
print("Loading inpainting module...")
try:
    from lama_inpaint import inpaint_lama_gpu, inpaint_opencv, DEVICE as INP_DEVICE
    USE_LAMA = True
    print(f"Inpainting ready on {INP_DEVICE}.")
except Exception as e:
    USE_LAMA = False
    print(f"lama_inpaint not available: {e}. Using OpenCV fallback.")

    def inpaint_opencv(image_np, mask_np):
        kernel = np.ones((7, 7), np.uint8)
        mask_d = cv2.dilate(mask_np, kernel, iterations=4)
        bgr = cv2.cvtColor(image_np, cv2.COLOR_RGB2BGR)
        result = cv2.inpaint(bgr, mask_d, inpaintRadius=7, flags=cv2.INPAINT_TELEA)
        return cv2.cvtColor(result, cv2.COLOR_BGR2RGB)

    def inpaint_lama_gpu(image_np, mask_np, device="cpu"):
        return inpaint_opencv(image_np, mask_np)


# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.post("/segment")
async def segment_image(
    image: UploadFile = File(...),
    text_prompt: str = Form(...),
    box_threshold: float = Form(0.3),
    text_threshold: float = Form(0.25)
):
    print(f"Segment: '{text_prompt}'")
    image_bytes = await image.read()
    try:
        image_pil = Image.open(BytesIO(image_bytes)).convert("RGB")
    except Exception as e:
        return {"error": f"Invalid image: {e}"}

    results = seg_model.predict(
        images_pil=[image_pil],
        texts_prompt=[text_prompt],
        box_threshold=box_threshold,
        text_threshold=text_threshold,
    )[0]

    if not len(results.get("masks", [])):
        return {"objects": []}

    image_np = np.array(image_pil)
    objects = []

    for i, mask in enumerate(results["masks"]):
        mask = mask.astype(bool)
        if mask.ndim > 2:
            mask = np.squeeze(mask, 0)

        x1, y1, x2, y2 = map(int, results["boxes"][i])
        x1, y1 = max(0, x1), max(0, y1)
        x2, y2 = min(image_np.shape[1], x2), min(image_np.shape[0], y2)

        cropped_mask  = mask[y1:y2, x1:x2]
        cropped_image = image_np[y1:y2, x1:x2]
        h, w = cropped_image.shape[:2]
        if h == 0 or w == 0:
            continue

        rgba = np.zeros((h, w, 4), dtype=np.uint8)
        rgba[..., :3] = cropped_image
        rgba[..., 3]  = cropped_mask.astype(np.uint8) * 255

        buf = BytesIO()
        Image.fromarray(rgba, "RGBA").save(buf, format="PNG")
        objects.append({
            "id": i,
            "label": results["labels"][i] if "labels" in results else f"obj_{i}",
            "score": float(results["scores"][i]) if "scores" in results else 1.0,
            "image": f"data:image/png;base64,{base64.b64encode(buf.getvalue()).decode()}",
            "x": x1, "y": y1, "width": w, "height": h,
        })

    print(f"Returning {len(objects)} objects.")
    return {"objects": objects}


@app.post("/inpaint")
async def inpaint_endpoint(
    image: UploadFile = File(...),
    mask: UploadFile = File(...)
):
    """
    image: original RGB image
    mask:  grayscale PNG — white (255) = fill this area, black (0) = keep
    """
    print("Inpaint request received...")
    try:
        image_np = np.array(Image.open(BytesIO(await image.read())).convert("RGB"))
        mask_np  = np.array(Image.open(BytesIO(await mask.read())).convert("L"))
        _, mask_bin = cv2.threshold(mask_np, 127, 255, cv2.THRESH_BINARY)

        if USE_LAMA:
            print("Running LaMa GPU inpainting...")
            result = inpaint_lama_gpu(image_np, mask_bin)
        else:
            print("Running OpenCV inpainting...")
            result = inpaint_opencv(image_np, mask_bin)

        buf = BytesIO()
        Image.fromarray(result).save(buf, format="PNG")
        buf.seek(0)
        return {"inpainted": f"data:image/png;base64,{base64.b64encode(buf.getvalue()).decode()}"}

    except Exception as e:
        traceback.print_exc()
        return {"error": str(e)}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
