import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Users, CircleCheck, Armchair, Search, Download, ScanLine, Inbox } from 'lucide-react';
import { getParticipants, markAttendance, checkInByCode } from '../../services/registrationService';
import StatCard from '../../components/dashboard/StatCard';
import { formatDate } from '../../utils/formatDate';

// Builds a CSV file in the browser and downloads it
const downloadCsv = (event, regs) => {
  const rows = [['Name', 'Email', 'Department', 'Year', 'Team', 'Team members', 'Ticket code', 'Attended']];
  regs.forEach((r) =>
    rows.push([
      r.user?.name, r.user?.email, r.user?.department, r.user?.year, r.teamName,
      (r.teamMembers || []).map((m) => `${m.name} <${m.email}>`).join('; '),
      r.ticketCode, r.attended ? 'Yes' : 'No',
    ])
  );
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.title.replace(/[^a-z0-9]+/gi, '-')}-participants.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

export default function Participants() {
  const { id } = useParams();
  const [data, setData] = useState({ key: null, event: null, regs: [], error: '' });
  const [search, setSearch] = useState('');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState(null); // { text, error }
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getParticipants(id)
      .then((res) => {
        if (!cancelled) setData({ key: id, event: res.event, regs: res.registrations, error: '' });
      })
      .catch((err) => {
        if (!cancelled) {
          setData({ key: id, event: null, regs: [], error: err.response?.data?.message || 'Could not load participants' });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (data.key !== id) {
    return <p className="py-24 text-center text-gray-500">Loading participants...</p>;
  }
  if (!data.event) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">{data.error}</h1>
        <Link to="/organizer" className="mt-4 inline-block font-medium text-primary">
          Back to dashboard
        </Link>
      </section>
    );
  }

  const { event, regs } = data;
  const attendedCount = regs.filter((r) => r.attended).length;
  const term = search.trim().toLowerCase();
  const shown = regs.filter(
    (r) =>
      !term ||
      [r.user?.name, r.user?.email, r.teamName, r.ticketCode].some((v) => (v || '').toLowerCase().includes(term))
  );

  const updateReg = (updated) =>
    setData((d) => ({
      ...d,
      regs: d.regs.map((r) =>
        r._id === updated._id ? { ...r, attended: updated.attended, attendedAt: updated.attendedAt } : r
      ),
    }));

  const toggleAttendance = async (reg) => {
    try {
      updateReg(await markAttendance(reg._id, !reg.attended));
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Could not update attendance', error: true });
    }
  };

  const handleCheckIn = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    try {
      const reg = await checkInByCode(id, code);
      updateReg(reg);
      setMessage({ text: `${reg.user.name} is checked in.`, error: false });
      setCode('');
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Check-in failed', error: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/organizer" className="mb-4 inline-flex items-center gap-1 text-sm text-gray-600 hover:text-primary">
        <ArrowLeft size={16} /> Dashboard
      </Link>
      <h1 className="text-3xl font-bold">{event.title}</h1>
      <p className="text-gray-600">
        {formatDate(event.date)}, {event.time} · {event.venue}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon={Users} label="Registered" value={regs.length} />
        <StatCard icon={CircleCheck} label="Checked in" value={attendedCount} tone="bg-green-50 text-green-700" />
        <StatCard icon={Armchair} label="Seats left" value={event.seatsLeft} tone="bg-amber-50 text-amber-700" />
      </div>

      {/* Check in by ticket code (the QR code contains this code) */}
      <form onSubmit={handleCheckIn} className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <ScanLine size={20} className="text-primary" />
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter or scan ticket code, e.g. ES-1A2B3C4D5E"
          className="min-w-[220px] flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          Check in
        </button>
      </form>
      {message && (
        <p className={`mt-3 rounded-lg px-4 py-2.5 text-sm ${message.error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-800'}`}>
          {message.text}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search size={16} className="absolute left-3 top-3 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, team or code"
            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-primary"
          />
        </div>
        <button
          onClick={() => downloadCsv(event, regs)}
          disabled={regs.length === 0}
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:border-primary hover:text-primary disabled:opacity-50"
        >
          <Download size={16} /> Export CSV
        </button>
      </div>

      {regs.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed border-gray-300 py-14 text-center">
          <Inbox size={40} className="text-gray-400" />
          <h2 className="mt-3 text-lg font-semibold">No registrations yet</h2>
          <p className="text-sm text-gray-600">Participants will appear here as students register.</p>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 font-medium">Participant</th>
                <th className="px-4 py-3 font-medium">Department</th>
                <th className="px-4 py-3 font-medium">Team</th>
                <th className="px-4 py-3 font-medium">Ticket</th>
                <th className="px-4 py-3 text-right font-medium">Attendance</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((reg) => (
                <tr key={reg._id} className="border-t border-gray-200">
                  <td className="px-4 py-3">
                    <p className="font-medium">{reg.user?.name}</p>
                    <p className="text-xs text-gray-500">{reg.user?.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    {reg.user?.department || '-'} {reg.user?.year && `(${reg.user.year})`}
                  </td>
                  <td className="px-4 py-3">
                    {reg.teamName ? (
                      <>
                        <p className="font-medium">{reg.teamName}</p>
                        <p className="text-xs text-gray-500">{reg.teamMembers.map((m) => m.name).join(', ')}</p>
                      </>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{reg.ticketCode}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => toggleAttendance(reg)}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        reg.attended ? 'bg-green-100 text-green-800' : 'border border-gray-300 text-gray-700'
                      }`}
                    >
                      {reg.attended ? 'Checked in' : 'Mark present'}
                    </button>
                  </td>
                </tr>
              ))}
              {shown.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    No matches for "{search}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}