import React, { useState } from "react";

const Configuration = () => {
  const [form, setForm] = useState({
    name: "",
    type: "",
    location: "",
    description: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // handle submit logic
  };

  const handleCancel = () => {
    setForm({ name: "", type: "", location: "", description: "" });
  };

  return (
    <div className="min-h-screen flex flex-col items-start justify-start px-16 p-12 bg-[#1A1B20] gap-16">
      <h2 className="text-5xl font-bold text-[#4CA0F5] mb-8">Configuration</h2>
      <form onSubmit={handleSubmit} className="w-full max-w-5xl gap-16 flex flex-col">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-8">
            <label className="text-3xl text-white w-72 text-right">Asset Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="flex-1 bg-gradient-to-r from-[#111111] to-[#23232a] text-white rounded-md px-4 py-2 border border-border shadow focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center gap-8">
            <label className="text-3xl text-white w-72 text-right">Asset Type</label>
            <input
              type="text"
              name="type"
              value={form.type}
              onChange={handleChange}
              className="flex-1 bg-gradient-to-r from-[#111111] to-[#23232a] text-white rounded-md px-4 py-2 border border-border shadow focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center gap-8">
            <label className="text-3xl text-white w-72 text-right">Asset Location</label>
            <input
              type="text"
              name="location"
              value={form.location}
              onChange={handleChange}
              className="flex-1 bg-gradient-to-r from-[#111111] to-[#23232a] text-white rounded-md px-4 py-2 border border-border shadow focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center gap-8">
            <label className="text-3xl text-white w-72 text-right">Asset Description</label>
            <input
              type="text"
              name="description"
              value={form.description}
              onChange={handleChange}
              className="flex-1 bg-gradient-to-r from-[#111111] to-[#23232a] text-white rounded-md px-4 py-2 border border-border shadow focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="flex gap-8 mt-10 justify-center">
          <button
            type="submit"
            className="bg-gradient-to-r from-[#006EBC] to-[#003256] text-white font-bold py-2 px-8 rounded-full text-2xl shadow-md hover:opacity-90 transition"
          >
            Submit
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="bg-white text-[#2563eb] font-bold py-2 px-8 rounded-full text-2xl shadow-md border border-[#2563eb] hover:bg-gray-100 transition"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default Configuration;
