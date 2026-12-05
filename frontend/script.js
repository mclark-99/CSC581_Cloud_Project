const imageInput = document.getElementById("imageInput");
const imagePreview = document.getElementById("imagePreview");
const uploadButton = document.getElementById("uploadButton");
const uploadStatus = document.getElementById("uploadStatus");

imageInput.addEventListener("change", function() {
    const file = imageInput.files[0];

    if (file) {
        uploadStatus.textContent = "";
        uploadStatus.className = "";
        const imageURL = URL.createObjectURL(file);

        imagePreview.src = imageURL;
        imagePreview.style.display = "block";

        uploadButton.disabled = false;
        uploadButton.textContent = "Upload Image";
    }
});

uploadButton.addEventListener("click", async function() {
    const file = imageInput.files[0];

    if (!file || uploadButton.disabled) {
        return;
    }

    uploadButton.disabled = true;
    imageInput.disabled = true;
    uploadButton.textContent = "Processing...";

    uploadStatus.textContent = "Uploading and processing your image...";
    uploadStatus.className = "";

    const formData = new FormData();
    formData.append("image", file);

    try {
        const response = await fetch("http://localhost:30080/images", {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            throw new Error("Image upload failed.");
        }

        console.log("Image processed successfully!");

        uploadStatus.textContent = "Image successfully processed and saved!";
        uploadStatus.className = "success";

        uploadButton.textContent = "Uploaded!";
        imageInput.value = "";

    } catch (error) {
        console.error("Upload error:", error);

        uploadStatus.textContent = "Upload failed. Please try again.";
        uploadStatus.className = "error";

        uploadButton.disabled = false;
        uploadButton.textContent = "Upload Image";

    } finally {
        imageInput.disabled = false;
    }
});