// This is a ready-to-use React + Tailwind CSS project for CodeSandbox
// Copy this entire code into CodeSandbox (https://codesandbox.io/s/) or StackBlitz to run a live demo.

import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom";
import './index.css'; // include TailwindCSS

function FamilyCalendarApp() {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(today);
  const [selectedDate, setSelectedDate] = useState(today);
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: "",
    startTime: "12:00",
    endTime: "12:00",
    member: "Matt",
    recurrence: "none",
    recurringDays: [],
  });

  const familyMembers = [
    { name: "Matt", color: "#1E3A8A" },
    { name: "Diana", color: "#0F766E" },
    { name: "Jude", color: "#7C3AED" },
    { name: "Lara", color: "#B45309" },
  ];

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  useEffect(() => {
    const saved = localStorage.getItem("familyCalendarEvents");
    if (saved) setEvents(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("familyCalendarEvents", JSON.stringify(events));
  }, [events]);

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const startDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const generateMockWeather = (day) => {
    const conditions = ["☀️", "🌤", "⛅", "🌧", "🌩"];
    const temp = 18 + (day % 10);
    return { icon: conditions[day % conditions.length], temp };
  };

  const formatDateKey = (date) => date.toISOString().split("T")[0];

  const doesEventOccur = (event, date) => {
    const eventDate = new Date(event.date);
    const diffDays = Math.floor((date - eventDate) / (1000 * 60 * 60 * 24));

    if (event.recurrence === "daily") return diffDays >= 0;
    if (event.recurrence === "weekly") {
      if (event.recurringDays.length > 0) return diffDays >= 0 && event.recurringDays.includes(date.getDay());
      return diffDays >= 0 && diffDays % 7 === 0;
    }
    if (event.recurrence === "fortnightly") return diffDays >= 0 && diffDays % 14 === 0;
    if (event.recurrence === "monthly") return diffDays >= 0 && date.getDate() === eventDate.getDate();
    return formatDateKey(date) === event.date;
  };

  const addEvent = () => {
    const newEvent = { id: Date.now(), ...form, date: formatDateKey(selectedDate) };
    setEvents([...events, newEvent]);
    setShowModal(false);
    setForm({ title: "", startTime: "12:00", endTime: "12:00", member: "Matt", recurrence: "none", recurringDays: [] });
  };

  const toggleRecurringDay = (index) => {
    setForm((prev) => {
      const exists = prev.recurringDays.includes(index);
      return { ...prev, recurringDays: exists ? prev.recurringDays.filter((d) => d !== index) : [...prev.recurringDays, index] };
    });
  };

  const monthName = currentDate.toLocaleString("default", { month: "long", year: "numeric" });

  return (
    <div className="min-h-screen bg-slate-100 p-4">
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-6">
        {/* Month View */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex justify-between mb-4">
            <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} className="px-3 py-1 bg-slate-200 rounded hover:bg-slate-300">Prev</button>
            <h2 className="text-2xl font-semibold text-slate-800">{monthName}</h2>
            <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} className="px-3 py-1 bg-slate-200 rounded hover:bg-slate-300">Next</button>
          </div>

          <div className="grid grid-cols-7 gap-3 text-center text-sm">
            {[...Array(startDay)].map((_, i) => (<div key={i}></div>))}
            {[...Array(daysInMonth)].map((_, day) => {
              const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day + 1);
              const weather = generateMockWeather(day + 1);
              const dayEvents = events.filter((e) => doesEventOccur(e, date));
              return (
                <div key={day} onClick={() => setSelectedDate(date)} className="bg-slate-50 hover:bg-slate-200 transition rounded-xl p-2 cursor-pointer">
                  <div className="font-medium text-slate-700">{day + 1}</div>
                  <div className="text-xs text-slate-500">{weather.icon} {weather.temp}°</div>
                  {dayEvents.slice(0, 2).map((event) => {
                    const member = familyMembers.find((m) => m.name === event.member);
                    return (<div key={event.id} className="mt-1 rounded px-1 text-white text-xs" style={{ backgroundColor: member.color }}>{event.title}</div>);
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Day View */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-slate-800 mb-3">{selectedDate.toDateString()}</h2>
          <div className="mb-4 text-slate-600">Weather: {generateMockWeather(selectedDate.getDate()).icon} {generateMockWeather(selectedDate.getDate()).temp}°C</div>
          <div className="space-y-3">
            {events.filter((e) => doesEventOccur(e, selectedDate)).map((event) => {
              const member = familyMembers.find((m) => m.name === event.member);
              return (<div key={event.id} className="p-3 rounded-xl text-white text-sm shadow" style={{ backgroundColor: member.color }}>{event.startTime} - {event.endTime} | {event.title} ({event.member})</div>);
            })}
          </div>
          <button onClick={() => setShowModal(true)} className="mt-6 bg-slate-800 hover:bg-slate-900 text-white px-5 py-2 rounded-xl transition">Add Event</button>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-2xl w-96 shadow-xl">
            <h3 className="font-semibold text-lg mb-4 text-slate-800">New Event</h3>
            <input placeholder="Title" className="w-full border border-slate-300 rounded-lg p-2 mb-3" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <div className="grid grid-cols-2 gap-3 mb-3">
              <input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="border border-slate-300 rounded-lg p-2" />
              <input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className="border border-slate-300 rounded-lg p-2" />
            </div>
            <select className="w-full border border-slate-300 rounded-lg p-2 mb-3" value={form.member} onChange={(e) => setForm({ ...form, member: e.target.value })}>
              {familyMembers.map((m) => (<option key={m.name}>{m.name}</option>))}
            </select>
            <select className="w-full border border-slate-300 rounded-lg p-2 mb-3" value={form.recurrence} onChange={(e) => setForm({ ...form, recurrence: e.target.value })}>
              <option value="none">No Recurrence</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="fortnightly">Fortnightly</option>
              <option value="monthly">Monthly</option>
            </select>
            {form.recurrence === "weekly" && (<div className="mb-4"><p className="text-sm text-slate-600 mb-2">Select Days</p><div className="flex flex-wrap gap-2">{weekDays.map((day, index) => (<button key={index} onClick={() => toggleRecurringDay(index)} className={`px-3 py-1 rounded-full text-xs border transition ${form.recurringDays.includes(index) ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-700"}`}>{day}</button>))}</div></div>)}
            <div className="flex justify-between">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600">Cancel</button>
              <button onClick={addEvent} className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl transition">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

ReactDOM.render(<FamilyCalendarApp />, document.getElementById("root"));