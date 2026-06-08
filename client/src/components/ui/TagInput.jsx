import { useState } from 'react';
import { X } from 'lucide-react';

export default function TagInput({ tags = [], onChange, suggestions = [], placeholder = 'Add tag...' }) {
  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filtered = suggestions.filter(
    (s) => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s)
  );

  const addTag = (tag) => {
    if (tag && !tags.includes(tag)) {
      onChange([...tags, tag]);
    }
    setInput('');
    setShowSuggestions(false);
  };

  const removeTag = (tag) => onChange(tags.filter((t) => t !== tag));

  return (
    <div className="relative">
      <div className="flex flex-wrap gap-2 p-2 bg-secondary border border-border rounded-lg min-h-[42px]">
        {tags.map((tag) => (
          <span key={tag} className="flex items-center gap-1 bg-accent/10 text-accent-light px-2 py-0.5 rounded-full text-sm">
            {tag}
            <button type="button" onClick={() => removeTag(tag)}><X size={12} /></button>
          </span>
        ))}
        <input
          value={input}
          onChange={(e) => { setInput(e.target.value); setShowSuggestions(true); }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); addTag(input.trim()); }
            if (e.key === 'Backspace' && !input && tags.length) removeTag(tags[tags.length - 1]);
          }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
          placeholder={tags.length ? '' : placeholder}
          className="flex-1 min-w-[100px] bg-transparent outline-none text-sm text-text-primary placeholder:text-text-secondary"
        />
      </div>
      {showSuggestions && filtered.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-lg shadow-xl max-h-40 overflow-y-auto">
          {filtered.slice(0, 8).map((s) => (
            <button
              key={s}
              type="button"
              onMouseDown={() => addTag(s)}
              className="w-full text-left px-3 py-2 text-sm hover:bg-secondary transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
