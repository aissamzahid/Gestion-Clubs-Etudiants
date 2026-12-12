import React from 'react';

export default function CardKPI({ label, value, sub, icon: Icon }) {
    return (
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs hover:border-slate-300 transition">
            <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-500">{label}</span>
                {Icon && <Icon className="w-4 h-4 text-slate-400" />}
            </div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
                {value}
            </div>
            {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
        </div>
    );
}