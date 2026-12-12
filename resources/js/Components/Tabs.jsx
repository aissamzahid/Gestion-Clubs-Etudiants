import React from 'react';

export default function Tabs({ tabs = [], active, onChange }) {
    return (
        <div className="border-b border-slate-200 mb-6">
            <nav className="-mb-px flex space-x-8 overflow-x-auto" aria-label="Onglets">
                {tabs.map((tab) => {
                    const isActive = active === tab.key;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => onChange(tab.key)}
                            className={`whitespace-nowrap py-3.5 px-1 border-b-2 text-sm transition-colors ${
                                isActive
                                    ? 'border-blue-600 text-blue-600 font-semibold'
                                    : 'border-transparent font-medium text-slate-500 hover:text-slate-800 hover:border-slate-300'
                            }`}
                        >
                            {tab.label}
                            {typeof tab.count === 'number' && (
                                <span className="ml-1.5 text-xs">({tab.count})</span>
                            )}
                        </button>
                    );
                })}
            </nav>
        </div>
    );
}