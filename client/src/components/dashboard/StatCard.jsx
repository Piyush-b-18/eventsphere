export default function StatCard({ icon: Icon, label, value, tone = 'bg-indigo-50 text-primary' }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4">
      <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${tone}`}>
        <Icon size={22} />
      </span>
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-gray-600">{label}</p>
      </div>
    </div>
  );
}