import { useState } from "react";
import ReactMarkdown from "react-markdown";

const QAItem = ({ item, onUpdate }) => {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState(item.answer || "");
  const [note, setNote] = useState(item.note || "");

  const handleSave = () => {
    onUpdate?.(item._id, { answer, note });
  };

  return (
    <div className="bg-white rounded shadow mb-4 p-4 transition hover:shadow-md">
      <div className="flex justify-between items-center">
        <h3
          className="font-medium cursor-pointer"
          onClick={() => setOpen(!open)}
        >
          {item.question}
        </h3>

        <button onClick={() => onUpdate?.(item._id, { isPinned: !item.isPinned })}>
          {item.isPinned ? "📌" : "📍"}
        </button>
      </div>

      {open && (
        <div className="mt-3 space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Your Answer
            </label>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Write your answer here..."
              className="w-full border border-gray-200 rounded p-2 min-h-[100px] focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add personal notes..."
              className="w-full border border-gray-200 rounded p-2 min-h-[60px] focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <button
            onClick={handleSave}
            className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 transition"
          >
            Save Changes
          </button>
        </div>
      )}
    </div>
  );
};

export default QAItem;
