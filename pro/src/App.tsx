import { useState, useRef } from "react";
import "./App.css";

const apikey: string | undefined = import.meta.env.VITE_PUBLIC_IMAGE_ENHANCEMENT_API_KEY;

export default function Home() {
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [description, setDescription] = useState<string>("");

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setCurrentImage(e.target.result as string);
          setGeneratedImage(null); // Clear previous result when new file is selected
        }
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDescription(event.target.value);
  };

  const handleGenerateImage = async () => {
    if (!description || !currentImage) return;

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("background.prompt", description);
      formData.append("outputSize", "1000x1000");
      formData.append("padding", "0.1");

      const base64Response = await fetch(currentImage);
      const blob = await base64Response.blob();
      formData.append("imageFile", blob);

      const response = await fetch("https://image-api.photoroom.com/v2/edit", {
        method: "POST",
        headers: {
          "x-api-key": apikey || "",
        },
        body: formData,
      });

      if (!response.ok) {
        console.error("API request failed", response.status, await response.text());
        throw new Error(`API request failed with status: ${response.status}`);
      }

      const data = await response.blob();
      const url = URL.createObjectURL(data);
      setGeneratedImage(url);
    } catch (error) {
      console.error("Error generating image:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title">AI IMAGE ENHANCER</h1>
      </header>

      <main className="content-wrapper">
        <section className="glass-card">
          <div className="image-grid">
            {/* Original Image */}
            <div className={`image-container ${currentImage ? 'has-image' : ''}`}>
              {currentImage ? (
                <img
                  src={currentImage}
                  alt="Original"
                  className="preview-image"
                />
              ) : (
                <span className="placeholder-text">Upload an image to start</span>
              )}
            </div>

            {/* Enhanced Image */}
            <div className={`image-container ${generatedImage || loading ? 'has-image' : ''}`}>
              {loading ? (
                <div className="loader"></div>
              ) : generatedImage ? (
                <img
                  src={generatedImage}
                  alt="Enhanced"
                  className="preview-image"
                />
              ) : (
                <span className="placeholder-text">Enhanced image will appear here</span>
              )}
            </div>
          </div>

          <div className="controls-section">
            <input
              type="file"
              id="fileInput"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              style={{ display: 'none' }}
              ref={fileInputRef}
            />

            <div className="button-group">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-secondary"
              >
                {currentImage ? 'Change Image' : 'Choose Image'}
              </button>
            </div>

            {currentImage && (
              <div className="input-group">
                <input
                  type="text"
                  value={description}
                  onChange={handleChange}
                  className="detail-input"
                  placeholder="Describe the enhancement (e.g., 'Sunset background')"
                />
                <div className="button-group" style={{ marginTop: '1rem' }}>
                  <button
                    onClick={handleGenerateImage}
                    disabled={loading || !description}
                    className="btn btn-primary"
                  >
                    {loading ? "Enhancing..." : "Enhance Image"}
                  </button>
                </div>
              </div>
            )}

            {generatedImage && !loading && (
              <a
                className="download-link"
                download="enhanced-image.png"
                href={generatedImage}
              >
                Download Enhanced Image
              </a>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
