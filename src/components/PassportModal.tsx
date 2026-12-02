import React, { useState } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { downloadProjectZip } from '../utils/projectExport';

interface PassportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PassportModal: React.FC<PassportModalProps> = ({ isOpen, onClose }) => {
  const [university, setUniversity] = useState('Кафедра программной инженерии и информационных систем');
  const [studentName, setStudentName] = useState('Иванов А. С., группа ПИ-301');
  const [supervisor, setSupervisor] = useState('доц., к.т.н. Петров В. И.');
  const [year, setYear] = useState('2026');
  const [downloadingZip, setDownloadingZip] = useState(false);

  if (!isOpen) return null;

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      await downloadProjectZip();
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="passport-modal-title"
    >
      <div className="bg-[#12161F] border border-[#262E3F] rounded-xl max-w-2xl w-full shadow-2xl overflow-hidden text-slate-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#232B3B]">
          <h3 id="passport-modal-title" className="font-display text-lg font-bold text-white">
            Паспорт курсовой работы
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="p-1.5 text-slate-400 hover:text-white rounded-md hover:bg-[#1C2230] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="p-4 bg-[#0B0E14] border border-[#232B3B] rounded-lg space-y-2 text-sm">
            <div className="text-xs text-slate-400">Тема курсового проекта</div>
            <div className="font-display font-bold text-white leading-snug">
              Разработка UML-модели и прототипа модуля онлайн-калькулятора с интеграцией формул
            </div>
            <div className="text-xs text-slate-400 pt-1">
              Состав комплекса: инженерный калькулятор с клавиатурой и композицией формул, 5 диаграмм UML 2.5 (Use Case, Class, Sequence, Activity, State Machine), AST-визуализатор, графопостроитель и 10 модульных тестов.
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Подразделение / Кафедра
              </label>
              <input
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full px-3 py-2 text-sm text-white bg-[#090B10] border border-[#2A3346] rounded-lg focus:outline-none focus:border-[#FF5500]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Выполнил (Ф.И.О., группа)
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full px-3 py-2 text-sm text-white bg-[#090B10] border border-[#2A3346] rounded-lg focus:outline-none focus:border-[#FF5500]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Научный руководитель
              </label>
              <input
                type="text"
                value={supervisor}
                onChange={(e) => setSupervisor(e.target.value)}
                className="w-full px-3 py-2 text-sm text-white bg-[#090B10] border border-[#2A3346] rounded-lg focus:outline-none focus:border-[#FF5500]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Год защиты
              </label>
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono text-white bg-[#090B10] border border-[#2A3346] rounded-lg focus:outline-none focus:border-[#FF5500]"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#0B0E14] border-t border-[#232B3B]">
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={downloadingZip}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-200 bg-[#171C27] border border-[#2A3346] hover:border-slate-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-[#38BDF8]" />
            {downloadingZip ? 'Сборка архива...' : 'Скачать исходники (.zip)'}
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
            >
              Закрыть
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#FF5500] hover:bg-[#FF6A1A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Печать / PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
