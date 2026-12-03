const express = require("express");
const sharp = require("sharp");

const app = express();
const PORT = 3002;

const fs = require("fs").promises;
const path = require("path");
const { randomUUID } = require("crypto");

app.use(express.raw({
    type: ["image/jpeg", "image/png"],
    limit: "10mb"
}));

app.post("/process", async (req, res) => {
    try {
        const processedImage = await sharp(req.body)
            .resize({
                width: 1200,
                withoutEnlargement: true
            })
            .jpeg({ quality: 80 })
            .toBuffer();

        const filename = `${randomUUID()}.jpg`;
        const filePath = path.join("/app/images", filename);

        await fs.writeFile(filePath, processedImage);

        console.log(`Image saved: ${filename}`);

        res.set("Content-Type", "image/jpeg");
        res.send(processedImage);

    } catch (error) {
        console.error("Image processing or storage failed:", error);

        res.status(500).json({
            error: "Unable to process or save image."
        });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Image Processor running on port ${PORT}`);
});