import React, { useEffect, useState } from "react";
import ReactQuill from "react-quill-new";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "quill/dist/quill.snow.css";

const Write = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");
  const [file, setFile] = useState(null);

  
  const [previewUrl, setPreviewUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handlePublish = async (e) => {
    e.preventDefault();
    setError("");
    if (!title.trim() || !content.trim() || content === "<p><br></p>") {
      setError("Add a title and some content before publishing.");
      return;
    }

    setPublishing(true);
    try {
      let uploadedImageUrl = imageUrl;

      if (file && !imageUrl) {
        const formData = new FormData();
        formData.append("file", file);
        const uploadResponse = await axios.post("/api/upload", formData);
        uploadedImageUrl = uploadResponse.data.url;
        setImageUrl(uploadedImageUrl);
      }

      const postResponse = await axios.post("/api/posts", {
        title,
        desc: content,
        img: uploadedImageUrl,
        categoryId: category || null,
      });
      if (!postResponse.data?.id) {
        throw new Error("The server did not confirm that the post was saved. Restart the API server and try again.");
      }
      navigate("/", { state: { publishedPost: postResponse.data } });
    } catch (uploadOrPublishError) {
      const responseMessage = uploadOrPublishError.response?.data?.error
        || (typeof uploadOrPublishError.response?.data === "string" ? uploadOrPublishError.response.data : null);
      const message = uploadOrPublishError.response?.status === 401
        ? "Your login session expired. Log in again, then publish the post."
        : responseMessage || uploadOrPublishError.message || "Could not publish the post.";
      setError(message);
      console.error("Publish failed:", uploadOrPublishError);
    } finally {
      setPublishing(false);
    }
  };

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const res = await axios.get("/api/categories");
        setCategories(res.data);
      } catch (error) {
        console.error("Could not load categories:", error);
      }
    };

    fetchCategory();
  }, []);

  
  return (
    
    <div className="min-h-screen bg-white p-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_240px]">

        {/* LEFT */}
        <div>
          {/* Title */}
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mb-4 w-full border border-gray-300 px-4 py-2 text-sm outline-none focus:border-gray-500"
          />

          {/* React Quill */}
          <ReactQuill theme="snow" value={content} onChange={setContent} className="h-[250px]"
          />
        </div>

        {/* RIGHT */}
        <div className="space-y-4">

          {/* Publish */}
          <div className="border border-gray-300 p-3">

            <h2 className="text-xl font-title font-bold text-gray-600">
              Publish
            </h2>

            <div className="text-xs text-gray-600">
              <p>
                <span className="font-semibold font-title">Status:</span> Draft
              </p>

              <p>
                <span className="font-semibold font-title">Visibility:</span> Public
              </p>

              <label className="mt-2 block cursor-pointer text-xs text-gray-500 underline">
                {file ? file.name : "Upload Image"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => {
                    setFile(event.target.files?.[0] || null);
                    setImageUrl("");
                  }}
                />
              </label>
              {previewUrl && <img src={previewUrl} alt="Selected post" className="mt-2 h-24 w-full rounded object-cover" />}
              {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
            </div>

            <div className="mt-2 flex items-center justify-between">

              <button
                className="border border-gray-400 px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
              >
                Save as a draft
              </button>

              <button
                type="button"
                onClick={handlePublish}
                disabled={publishing}
                className="bg-pink-500 px-3 py-2 text-xs text-white hover:bg-pink-700 disabled:opacity-60 rounded-md transition-colors"
              >
                {publishing ? "Publishing..." : "Publish"}
              </button>

            </div>
          </div>

          {/* Category */}
          <div className="border border-gray-300 p-3">

            <h2 className="text-xl font-bold font-title text-gray-600">
              Category
            </h2>

            <div className="mt-1 space-y-1">
              {categories.map((item) => (
                <label
                  key={item.id}
                  className="flex items-center gap-1 text-xs text-gray-600 font-title hover:text-gray-800 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="category"
                    value={item.id}
                    checked={category === String(item.id)}
                    onChange={(e) => setCategory(e.target.value)}
                    className="h-3 w-3"
                  />

                  {item.name}
                </label>
              ))}
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

export default Write;
