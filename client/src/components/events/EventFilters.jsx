import { CATEGORIES, CATEGORY_STYLES, DEPARTMENTS } from '../../utils/constants';

const dateOptions = [
  { value: '', label: 'Any time' },
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
];

const feeOptions = [
  { value: '', label: 'All' },
  { value: 'free', label: 'Free' },
  { value: 'paid', label: 'Paid' },
];

// Draws a group of radio buttons
const radioGroup = (name, options, current, onChange) =>
  options.map((opt) => (
    <label key={opt.value} className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
      <input
        type="radio"
        name={name}
        checked={current === opt.value}
        onChange={() => onChange(name, opt.value)}
        className="accent-primary"
      />
      {opt.label}
    </label>
  ));

export default function EventFilters({
  selectedCategories, date, fee, department, onToggleCategory, onChange, onClear,
}) {
  return (
    <div className="space-y-6 rounded-xl border border-gray-200 bg-white p-4">
      <div>
        <h3 className="mb-2 text-sm font-semibold">Category</h3>
        <div className="space-y-2">
          {CATEGORIES.map((cat) => {
            const Icon = CATEGORY_STYLES[cat].icon;
            return (
              <label key={cat} className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(cat)}
                  onChange={() => onToggleCategory(cat)}
                  className="accent-primary"
                />
                <Icon size={14} />
                {cat}
              </label>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold">Date</h3>
        <div className="space-y-2">{radioGroup('date', dateOptions, date, onChange)}</div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold">Department</h3>
        <select
          value={department}
          onChange={(e) => onChange('department', e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-2 py-2 text-sm outline-none focus:border-primary"
        >
          <option value="">All departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold">Fee</h3>
        <div className="space-y-2">{radioGroup('fee', feeOptions, fee, onChange)}</div>
      </div>

      <button
        onClick={onClear}
        className="w-full rounded-lg border border-gray-300 py-2 text-sm font-medium text-gray-700 hover:border-primary hover:text-primary"
      >
        Clear all filters
      </button>
    </div>
  );
}