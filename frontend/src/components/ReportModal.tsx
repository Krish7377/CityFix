"use client";

import { useState, useEffect } from "react";
import { submitComplaint } from "@/services/api";
import { User } from "firebase/auth";

interface Props {
  onClose: () => void;
  user: User;
}

interface Errors {
  title?: string;
  description?: string;
  location?: string;
  file?: string;
}

export default function ReportModal({ onClose, user }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Disable background scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  const validate = (): boolean => {
    const newErrors: Errors = {};

    if (!title.trim()) newErrors.title = "Title is required";
    if (!description.trim()) newErrors.description = "Description is required";
    if (!location.trim()) newErrors.location = "Location is required";
    if (!file) newErrors.file = "Image is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("userName", user.displayName || "");
      formData.append("userEmail", user.email || "");
      formData.append("description", title + " - " + description);
      formData.append("location", location);
      formData.append("image", file as File);

      await submitComplaint(formData);

      setSuccess(true);

      setTitle("");
      setDescription("");
      setLocation("");
      setFile(null);
      setErrors({});

      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl relative max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-gray-200 px-8 py-6">
          <h2 className="text-2xl font-bold text-primary-700">
            Submit Waste Complaint
          </h2>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl"
          >
            ✕
          </button>
        </div>

        {success ? (
          <div className="px-8 py-16 text-center space-y-4">
            <div className="text-5xl">✅</div>
            <h3 className="text-xl font-bold text-primary-600">
              Complaint Submitted Successfully!
            </h3>
            <p className="text-gray-600">
              Our team will review and take action soon.
            </p>
          </div>
        ) : (
          <>
            <div className="px-8 py-8 space-y-8">
              {/* Title */}
              <div>
                <input
                  type="text"
                  placeholder="Short title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 ${
                    errors.title
                      ? "border-red-400 focus:ring-red-400"
                      : "border-gray-300 focus:ring-primary-500"
                  }`}
                />
                {errors.title && (
                  <p className="text-red-500 text-sm mt-1">{errors.title}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <textarea
                  placeholder="Describe the issue..."
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 ${
                    errors.description
                      ? "border-red-400 focus:ring-red-400"
                      : "border-gray-300 focus:ring-primary-500"
                  }`}
                />
                {errors.description && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Location */}
              <div>
                <input
                  type="text"
                  placeholder="Enter area / landmark"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 ${
                    errors.location
                      ? "border-red-400 focus:ring-red-400"
                      : "border-gray-300 focus:ring-primary-500"
                  }`}
                />
                {errors.location && (
                  <p className="text-red-500 text-sm mt-1">{errors.location}</p>
                )}
              </div>

              {/* Image */}
              <div>
                <div
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition ${
                    errors.file
                      ? "border-red-400"
                      : "border-gray-300 hover:border-primary-500"
                  }`}
                >
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    id="fileUpload"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />

                  <label
                    htmlFor="fileUpload"
                    className="cursor-pointer text-gray-600"
                  >
                    {file ? (
                      <>
                        <p className="text-primary-600 font-medium mb-2">
                          {file.name}
                        </p>
                        <img
                          src={URL.createObjectURL(file)}
                          alt="Preview"
                          className="max-h-40 mx-auto rounded-lg shadow"
                        />
                      </>
                    ) : (
                      <p className="text-lg font-medium">
                        Click to upload image
                      </p>
                    )}
                  </label>
                </div>

                {errors.file && (
                  <p className="text-red-500 text-sm mt-2 text-center">
                    {errors.file}
                  </p>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 px-8 py-6 flex justify-end gap-4">
              <button
                onClick={onClose}
                className="px-6 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 transition"
              >
                Cancel
              </button>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="px-6 py-2 rounded-lg bg-primary-500 hover:bg-primary-600 text-white font-semibold transition"
              >
                {loading ? "Submitting..." : "Submit Complaint"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
