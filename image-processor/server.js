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

app.get("/images", async (req, res) => {
    try {
        const files = await fs.readdir("/app/images");

        const images = files.filter(file => 
            file.endsWith(".jpg")
        );

        res.json(images);

    } catch (error) {
        console.error("Unable to retrieve images:", error);

        res.status(500).json({
            error: "unable to retrieve saved images."
        });
    }
});

app.get("/images/:filename", async (req, res) => {
    try {
        const filename = req.params.filename;

        if (!/^[a-f0-9-]{36}\.jpg$/i.test(filename)) {
            return res.status(400).json({
                error: "invalid filename."
            });
        }

        const filePath = path.join("/app/images", filename);
        const image = await fs.readFile(filePath);

        res.set("Content-Type", "image/jpeg");
        res.send(image);

    } catch (error) {
        if (error.code === "ENOENT") {
            return res.status(404).json({
                error: "Image not found."
            });
        }

        console.error("Unable to retrieve image.", error);

        res.status(500).json({
            error: "Unable to retrieve image."
        });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Image Processor running on port ${PORT}`);
});