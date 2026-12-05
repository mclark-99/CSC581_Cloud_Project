const galleryContainer = document.getElementById("galleryContainer");
const galleryStatus = document.getElementById("galleryStatus");

const API_URL = "http://localhost:30080";

async function loadGallery() {
    try {
        const response = await fetch(`${API_URL}/images`);

        if (!response.ok) {
            throw new Error("Unable to retrieve images.");
        }

        const images = await response.json();

        if (images.length === 0) {
            galleryStatus.textContent = "No images uploaded yet.";
            return;
        }

        galleryStatus.textContent = "";
        galleryContainer.innerHTML = "";

        images.forEach(filename => {
            const card = document.createElement("div");
            card.className = "gallery-card";

            const image = document.createElement("img");
            image.src = `${API_URL}/images/${encodeURIComponent(filename)}`;
            image.alt = "Processed image";
            image.loading = "lazy";

            card.appendChild(image);
            galleryContainer.appendChild(card);
        });

    } catch (error) {
        console.error("Gallery loading failed:", error);

        galleryStatus.textContent = "Unable to load saved images.";
    }
}

loadGallery();