"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight, Award, Check, CheckCircle2, CircleHelp, Fingerprint,
  Lightbulb, LockKeyhole, Search, Sparkles, Target, Trophy,
} from "lucide-react";
import { accuracy, cases, isUnlocked, levelNames, type Results } from "@/lib/cases";
import ThemePicker from "./theme-picker";

const STORAGE_KEY = "sentence-sleuth-progress-v1";
const focusStyles = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d2925f]";
const mutedText = "text-[#566c5c] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:text-[#405b50]";
const sideTitle = "mb-[15px] flex items-start gap-2 font-[Georgia,serif] text-[28px] leading-[1.1] tracking-[-1.2px] min-[1001px]:text-[31px] [&>svg]:mt-[3px] [&>svg]:size-[23px] [&>svg]:shrink-0 [&>svg]:text-[#96a79a]";
const sideAccent = "font-normal text-[#74917a] [[data-theme=dark]_&]:text-[#b7ddc1] [[data-theme=rainbow]_&]:text-[#70428a]";
const sectionHeading = "text-[16px] font-bold text-[#57765e] [[data-theme=dark]_&]:text-[#b7ddc1]";
const sectionCopy = "mt-[6px] text-[14px] leading-[1.5] text-[#5e7262] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:text-[#405b50]";
const sectionBorder = "border-t border-[#dfe5da] pt-[17px] [[data-theme=dark]_&]:border-[#555b58] [[data-theme=rainbow]_&]:border-[#cbb4c9]";
const actionButton = `flex w-full cursor-pointer items-center justify-center gap-2 rounded-[5px] border p-3 text-[14px] font-bold [&>svg:last-child]:ml-auto ${focusStyles}`;

export default function Home() {
  const [results, setResults] = useState<Results>({});
  const [loaded, setLoaded] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [caseId, setCaseId] = useState(1);
  const [solved, setSolved] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [message, setMessage] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
          const valid: Results = {};
          for (const [id, value] of Object.entries(parsed)) {
            if (cases.some((item) => item.id === Number(id)) && typeof value === "object" && value !== null &&
              "mistakes" in value && "corrections" in value && typeof value.mistakes === "number" &&
              typeof value.corrections === "number" && Number.isInteger(value.mistakes) && value.mistakes >= 0 &&
              Number.isInteger(value.corrections) && value.corrections > 0) {
              valid[Number(id)] = { mistakes: value.mistakes, corrections: value.corrections };
            }
          }
          setResults(valid);
          const next = cases.find((item) => !valid[item.id] && isUnlocked(item.level, valid));
          if (next) setCaseId(next.id);
        }
      }
    } catch (error) {
      console.error("Could not load saved detective progress:", error);
      setStorageError(true);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
    } catch (error) {
      console.error("Could not save detective progress:", error);
      setStorageError(true);
    }
  }, [results, loaded]);

  const currentCase = cases.find((item) => item.id === caseId) ?? cases[0];
  const errorCount = currentCase.words.filter((word) => word.mistake).length;
  const completedCount = Object.keys(results).length;
  const score = accuracy(results);
  const perfectCount = Object.values(results).filter((result) => result.mistakes === 0).length;
  const badges = [
    { title: "First Case", description: "Solve your first case", earned: completedCount >= 1, icon: <Fingerprint size={22} /> },
    { title: "Sharp Eyes", description: "Solve 3 cases perfectly", earned: perfectCount >= 3, icon: <Target size={22} /> },
    { title: "Word Wizard", description: "Solve all cases with 80% accuracy", earned: completedCount === cases.length && score >= 80, icon: <Trophy size={22} /> },
  ];
  const badgeCount = badges.filter((badge) => badge.earned).length;
  const nextCase = useMemo(() => cases.find((item) => !results[item.id] && isUnlocked(item.level, results)), [results]);

  function openCase(id: number) {
    const target = cases.find((item) => item.id === id);
    if (!target || !isUnlocked(target.level, results)) return;
    setCaseId(id);
    setSolved([]);
    setSelected(null);
    setMistakes(0);
    setMessage("");
    setShowHint(false);
    setCompleted(false);
    document.getElementById("case-file")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function selectWord(index: number) {
    if (completed) return;
    if (solved.includes(index)) {
      setMessage("You’ve already cracked that clue!");
      return;
    }
    if (!currentCase.words[index].mistake) {
      setMistakes((count) => count + 1);
      setSelected(null);
      setMessage("Not quite—that word looks right. Have another look!");
      return;
    }
    setSelected(index);
    setMessage("");
  }

  function chooseAnswer(answer: string) {
    if (selected === null) return;
    const mistake = currentCase.words[selected].mistake;
    if (!mistake) return;
    if (answer !== mistake.answer) {
      setMistakes((count) => count + 1);
      setMessage("Not quite! Give it another try.");
      return;
    }
    const newSolved = [...solved, selected];
    setSolved(newSolved);
    setSelected(null);
    setMessage("");
    if (newSolved.length === errorCount) {
      setCompleted(true);
      setResults((previous) => {
        const old = previous[currentCase.id];
        if (old && old.mistakes <= mistakes) return previous;
        return { ...previous, [currentCase.id]: { mistakes, corrections: errorCount } };
      });
    }
  }

  return (
    <div id="top" className="mx-auto flex min-h-screen max-w-[1800px] flex-col">
      <main className="flex-1">
        <header className="px-5 pt-12 pb-[34px] text-center min-[641px]:pt-[46px] min-[641px]:pb-9">
          <div className="flex items-center justify-center gap-2 text-[12px] font-extrabold tracking-[1.5px] text-[#798c7b] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:text-[#704961]"><span className="size-[7px] rounded-full bg-[#d99a68]" /> A LITTLE MYSTERY FOR YOUR BIG BRAIN</div>
          <h1 className="mt-[17px] mb-3 font-[Georgia,'Times_New_Roman',serif] text-[43px] leading-[1.07] tracking-[-2px] max-[380px]:text-[37px] min-[641px]:text-[clamp(43px,4.5vw,65px)] min-[641px]:tracking-[-2.7px]">Every sentence<br /><em className={sideAccent}>has a story.</em></h1>
          <p className="text-[16px] leading-[1.7] text-[#566c5c] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:text-[#405b50]">Put on your detective hat and find the clues.</p>
        </header>

        <div className="mx-auto flex max-w-[790px] flex-col items-start gap-[35px] px-[18px] pb-[55px] min-[641px]:grid min-[641px]:grid-cols-[minmax(150px,1fr)_minmax(350px,460px)] min-[641px]:px-[25px] min-[641px]:pb-[60px] min-[1001px]:max-w-[1250px] min-[1001px]:grid-cols-[minmax(180px,1fr)_minmax(390px,500px)_minmax(180px,1fr)] min-[1001px]:gap-[clamp(35px,5vw,75px)]">
          <aside className="order-1 w-full min-w-0 min-[641px]:order-none" aria-labelledby="guide-title">
            <h2 id="guide-title" className={sideTitle}><Sparkles aria-hidden="true" /><span>Sharp eyes.<br /><em className={sideAccent}>Big discoveries.</em></span></h2>
            <p className={`text-[16px] leading-[1.8] min-[641px]:max-w-[220px] ${mutedText}`}>A sentence is hiding a mistake or two. Can you find them and put things right?</p>
            <div className="mt-[27px] grid grid-cols-3 gap-[10px] min-[641px]:grid-cols-1 min-[641px]:gap-[17px]">
              <div className="flex flex-col items-start gap-[10px] min-[641px]:flex-row min-[641px]:items-center min-[641px]:gap-3"><span className="grid size-[37px] shrink-0 place-items-center rounded-[5px] bg-[#789a7d] text-white"><Search size={18} /></span><p className={`text-[14px] leading-[1.5] ${mutedText}`}><strong className="mb-[3px] block text-[14px] text-[#263d32] [[data-theme=dark]_&]:text-[#d3dad4]">Find a clue</strong>Tap a word or punctuation that looks wrong.</p></div>
              <div className="flex flex-col items-start gap-[10px] min-[641px]:flex-row min-[641px]:items-center min-[641px]:gap-3"><span className="grid size-[37px] shrink-0 place-items-center rounded-[5px] bg-[#d8ae6d] text-white"><Check size={19} /></span><p className={`text-[14px] leading-[1.5] ${mutedText}`}><strong className="mb-[3px] block text-[14px] text-[#263d32] [[data-theme=dark]_&]:text-[#d3dad4]">Make the fix</strong>Choose the correction that fits.</p></div>
              <div className="flex flex-col items-start gap-[10px] min-[641px]:flex-row min-[641px]:items-center min-[641px]:gap-3"><span className="grid size-[37px] shrink-0 place-items-center rounded-[5px] bg-[#aeb8ac] text-white"><Lightbulb size={18} /></span><p className={`text-[14px] leading-[1.5] ${mutedText}`}><strong className="mb-[3px] block text-[14px] text-[#263d32] [[data-theme=dark]_&]:text-[#d3dad4]">Learn something new</strong>Discover why your answer is right.</p></div>
            </div>
            <p className="mt-[30px] font-[Georgia,serif] text-[16px] leading-[1.6] italic text-[#5e7262] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:text-[#405b50]">Psst... take your time. Accuracy is your superpower.</p>
            <div className="mt-[25px] rounded-lg bg-[#e9eee2] px-[19px] py-5 text-[#536e59] min-[641px]:mt-[45px] [[data-theme=dark]_&]:bg-[#394441] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:bg-[#c9efda]"><div className="flex items-center justify-between text-[12px] font-extrabold tracking-[1px] text-[#52745b] [[data-theme=dark]_&]:text-[#b7ddc1]"><span>YOUR MISSION</span><Sparkles size={17} /></div><h3 className="mt-3 font-[Georgia,serif] text-[23px] leading-[1.2] text-[#3d6249] [[data-theme=dark]_&]:text-[#b7ddc1]">One clue at a time.</h3><p className="mt-2 text-[16px] leading-[1.6]">Practise spelling, grammar, punctuation and those tricky word mix-ups.</p></div>
          </aside>

          <section id="case-file" className="order-0 w-full min-w-0 scroll-mt-5 rounded-[12px] border border-[#e6eae1] bg-white px-5 pt-5 shadow-[0_15px_40px_#344d3210,0_2px_6px_#344d3206] min-[641px]:order-none min-[641px]:px-[34px] min-[641px]:pt-[22px] [[data-theme=dark]_&]:border-[#555b58] [[data-theme=dark]_&]:bg-[#303236] [[data-theme=rainbow]_&]:border-[#cda7d9] [[data-theme=rainbow]_&]:bg-[#fff0fb] [[data-theme=rainbow]_&]:shadow-[0_15px_40px_#78638c30,0_2px_6px_#78638c15]" aria-label="Sentence investigation">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#edf0ea] pb-[14px] text-[12px] font-extrabold tracking-[1px] text-[#607565] max-[380px]:text-[12px] max-[380px]:tracking-[.5px] [[data-theme=dark]_&]:border-[#555b58] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:border-[#cbb4c9] [[data-theme=rainbow]_&]:text-[#6c5970]"><ThemePicker /><span>LEVEL {currentCase.level} · {levelNames[currentCase.level - 1].toUpperCase()}</span></div>
            <div className="flex items-end justify-between gap-3 pt-[25px]"><div><span className="text-[12px] font-extrabold tracking-[1px] text-[#98603c] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:text-[#704961]">{currentCase.category}</span><h2 className="mt-[7px] font-[Georgia,serif] text-[29px] leading-[1.12] tracking-[-1.2px] max-[380px]:text-[26px]">{currentCase.title}<span className="text-[#ddaa79]">.</span></h2></div><div className="shrink-0 font-[Georgia,serif] text-[29px] leading-none text-[#69836e] [[data-theme=dark]_&]:text-[#c1cac2]" aria-label={`${solved.length} of ${errorCount} clues solved`}>{solved.length} <small className="text-[19px] text-[#a7b3a5] [[data-theme=dark]_&]:text-[#c1cac2]">/ {errorCount}</small></div></div>
            <p className="mt-3 text-[16px] leading-[1.6] text-[#566c5c] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:text-[#405b50]">Something isn’t quite right here. Tap the part you think needs fixing.</p>
            <div className="mt-6 rounded-[6px] border border-[#e7ece3] bg-[#f8faf6] p-[19px] [[data-theme=dark]_&]:border-[#555b58] [[data-theme=dark]_&]:bg-[#414449] [[data-theme=rainbow]_&]:border-[#dfc5e7] [[data-theme=rainbow]_&]:bg-[#f8edff]">
              <div className="flex justify-between text-[12px] font-extrabold tracking-[1px] text-[#607565] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:text-[#6c5970]">THE SENTENCE <span className="text-[14px] text-[#d3ac79]">✳</span></div>
              <div className="mt-6 mb-[14px] flex flex-wrap justify-center gap-x-[3px] gap-y-[7px]" aria-label="Sentence to investigate">
                {currentCase.words.map((word, index) => (
                  <button key={`${currentCase.id}-${index}`} type="button" className={`cursor-pointer rounded-[5px] border px-1 py-[5px] font-[Georgia,serif] text-[25px] leading-[1.2] max-[380px]:text-[22px] ${focusStyles} ${solved.includes(index) ? "border-[#789a7d] bg-[#789a7d] text-white" : selected === index ? "border-[#e6c690] bg-[#fff1db] text-[#9c663c] [[data-theme=dark]_&]:border-[#d8ae6d] [[data-theme=dark]_&]:bg-[#6b543c] [[data-theme=dark]_&]:text-[#fff1d9]" : "border-transparent bg-transparent text-[#263d32] hover:border-[#b6ccb5] hover:bg-[#e9f1e7] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=dark]_&]:hover:border-[#87ad90] [[data-theme=dark]_&]:hover:bg-[#52635a]"}`} onClick={() => selectWord(index)} aria-label={`${solved.includes(index) ? "Corrected: " : ""}${solved.includes(index) ? word.mistake?.answer : word.text}`} aria-pressed={selected === index}>
                    {solved.includes(index) ? word.mistake?.answer : word.text}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex min-h-[100px] flex-col justify-center py-[18px]" aria-live="polite">
              {completed ? (
                <div className="flex justify-center gap-[9px] text-[#64866d] [[data-theme=dark]_&]:text-[#c5e1ca]"><CheckCircle2 size={20} className="shrink-0" /><div><strong className="text-[16px]">Case closed! Brilliant work.</strong><p className="mt-[5px] text-[14px] text-[#566c5c] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:text-[#405b50]">{mistakes === 0 ? "A perfect investigation!" : "Every clue is a chance to learn."}</p></div></div>
              ) : selected !== null ? (
                <div><div className="mb-[10px] text-center text-[16px] font-bold text-[#597663] [[data-theme=dark]_&]:text-[#c5e1ca]">Good spotting! What should it be?</div><div className="flex flex-wrap justify-center gap-[7px]">{currentCase.words[selected].mistake?.options.map((option) => <button key={option} type="button" className={`min-w-[65px] cursor-pointer rounded-[4px] border border-[#d9e5d7] bg-[#eef2eb] px-[14px] py-[9px] text-[16px] font-bold text-[#4a6b55] hover:bg-[#dbead9] [[data-theme=dark]_&]:border-[#69716d] [[data-theme=dark]_&]:bg-[#414449] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=dark]_&]:hover:bg-[#52635a] [[data-theme=rainbow]_&]:border-[#d6c3e4] [[data-theme=rainbow]_&]:bg-[#efe3f8] [[data-theme=rainbow]_&]:text-[#503d61] [[data-theme=rainbow]_&]:hover:bg-[#ddc7ee] ${focusStyles}`} onClick={() => chooseAnswer(option)}>{option}</button>)}</div></div>
              ) : (
                <p className="text-center text-[14px] text-[#5e7262] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:text-[#405b50]">{solved.length} of {errorCount} {errorCount === 1 ? "clue" : "clues"} solved · Take your time</p>
              )}
              {message && <div className="mt-[10px] flex items-center justify-center gap-[5px] text-center text-[14px] text-[#a46e4e] [[data-theme=dark]_&]:text-[#ffc0a6]"><CircleHelp size={15} /> {message}</div>}
            </div>
            <div className="mb-6">
              {completed ? (
                <><div className="mb-3 flex items-center gap-[6px] text-[12px] font-extrabold tracking-[1px] text-[#52745b] [[data-theme=dark]_&]:text-[#b7ddc1]"><Sparkles size={15} /> THE EXPLANATION</div><div className="mb-4 grid gap-[9px]">{currentCase.words.filter((word) => word.mistake).map((word) => <div className="flex gap-[7px] text-[16px] leading-[1.5] text-[#536e59] [[data-theme=dark]_&]:text-[#c5e1ca]" key={word.text}><Check className="shrink-0 text-[#789a7d]" size={15} /><span><strong>{word.mistake?.answer}</strong> — {word.mistake?.explanation}</span></div>)}</div>
                  {nextCase ? <button className={`${actionButton} border-[#789a7d] bg-[#789a7d] text-white hover:bg-[#64866b]`} onClick={() => openCase(nextCase.id)}>Take the next case <ArrowRight size={16} /></button> : <p className="text-center text-[16px] font-bold text-[#64866b] [[data-theme=dark]_&]:text-[#b7ddc1]">You’ve solved every case! ✳</p>}</>
              ) : showHint ? (
                <div className="flex gap-[9px] rounded-[5px] border border-[#f0e2c6] bg-[#fff9eb] p-[13px] text-[16px] leading-[1.5] text-[#806b4e] [[data-theme=dark]_&]:border-[#8d744b] [[data-theme=dark]_&]:bg-[#4a4030] [[data-theme=dark]_&]:text-[#ffe4ba]"><Lightbulb className="shrink-0 text-[#c99d5c]" size={17} /><span>{currentCase.hint}</span></div>
              ) : (
                <button className={`${actionButton} border-[#dce8da] bg-[#eef3ea] text-[#5e8066] hover:bg-[#e3eee0] [[data-theme=dark]_&]:border-[#69716d] [[data-theme=dark]_&]:bg-[#414449] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=dark]_&]:hover:bg-[#52635a] [[data-theme=rainbow]_&]:border-[#d6c3e4] [[data-theme=rainbow]_&]:bg-[#efe3f8] [[data-theme=rainbow]_&]:text-[#503d61] [[data-theme=rainbow]_&]:hover:bg-[#ddc7ee]`} onClick={() => setShowHint(true)}><Lightbulb size={17} /> Need a hint? <ArrowRight size={16} /></button>
              )}
            </div>
            <div className="-mx-5 flex justify-between gap-2 border-t border-[#edf0ea] px-5 py-[15px] text-[12px] font-extrabold tracking-[.9px] text-[#607565] min-[641px]:-mx-[34px] min-[641px]:px-[34px] [[data-theme=dark]_&]:border-[#555b58] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:border-[#cbb4c9] [[data-theme=rainbow]_&]:text-[#6c5970]"><span>✳ &nbsp; {completed ? "CASE CLOSED" : "A LITTLE CLUE GOES A LONG WAY"}</span><span>NO. {String(currentCase.id).padStart(3, "0")}</span></div>
          </section>

          <aside className="order-2 w-full min-w-0 min-[641px]:order-none min-[641px]:col-span-2 min-[1001px]:col-span-1 [&_button]:min-h-11 [&_button]:min-w-11" aria-labelledby="progress-title">
            <h2 id="progress-title" className={sideTitle}><Award aria-hidden="true" /><span><em className={sideAccent}>Look at you go.</em></span></h2>
            <p className={`text-[16px] leading-[1.8] min-[1001px]:max-w-[220px] ${mutedText}`}>Every little case adds up. Here’s how your detective journey is going.</p>
            {storageError && <p className="mt-[14px] rounded-[5px] border border-[#edcd98] bg-[#fff3dc] p-[10px] text-[14px] leading-[1.5] text-[#825c30]" role="alert">Your progress may not be saved in this browser. Check your browser storage settings.</p>}
            <section className="mt-7 mb-[25px] grid grid-cols-3 min-[1001px]:max-[1399px]:grid-cols-1 min-[1001px]:max-[1399px]:gap-4 [&>div+div]:border-l [&>div+div]:border-[#e0e6dc] [&>div+div]:pl-3 min-[1001px]:max-[1399px]:[&>div+div]:border-0 min-[1001px]:max-[1399px]:[&>div+div]:pl-0 [&_strong]:block [&_strong]:font-[Georgia,serif] [&_strong]:text-[30px] [&_strong]:leading-none [&_strong]:font-normal [&_strong]:tracking-[-1px] [&_span]:mt-[7px] [&_span]:block [&_span]:text-[12px] [&_span]:font-extrabold [&_span]:tracking-[.3px] [&_span]:text-[#5e7262] [[data-theme=dark]_&>div+div]:border-[#555b58] [[data-theme=dark]_&_span]:text-[#c1cac2] [[data-theme=rainbow]_&>div+div]:border-[#cbb4c9] [[data-theme=rainbow]_&_span]:text-[#6c5970]" aria-label="Your progress"><div><strong>{completedCount}</strong><span>CASES SOLVED</span></div><div><strong>{completedCount ? `${score}%` : "—"}</strong><span>ACCURACY</span></div><div><strong>{badgeCount}</strong><span>BADGES</span></div></section>
            <section className={sectionBorder} aria-labelledby="journey-title">
              <h3 id="journey-title" className={sectionHeading}>Your case files</h3>
              <p className={sectionCopy}>Finish each level to unlock the next.</p>
              <div className="mt-[13px] grid gap-2 min-[641px]:grid-cols-3 min-[1001px]:grid-cols-1">
                {[1, 2, 3].map((level) => {
                  const unlocked = isUnlocked(level, results);
                  const levelCases = cases.filter((item) => item.level === level);
                  const done = levelCases.filter((item) => results[item.id]).length;
                  return <div key={level} className={`rounded-[7px] border border-[#e6eae1] p-[10px] min-[641px]:p-3 [[data-theme=dark]_&]:border-[#555b58] [[data-theme=rainbow]_&]:border-[#ddc5e7] ${unlocked ? "bg-white [[data-theme=dark]_&]:bg-[#303236] [[data-theme=rainbow]_&]:bg-[#fff4fc]" : "bg-[#f9faf6] [[data-theme=dark]_&]:bg-[#292d2c] [[data-theme=rainbow]_&]:bg-[#f5eaf7]"}`}>
                    <div className="flex items-center justify-between gap-2"><div><span className="block text-[12px] font-extrabold tracking-[.8px] text-[#607565] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:text-[#6c5970]">LEVEL 0{level}</span><strong className="mt-1 block font-[Georgia,serif] text-[14px] font-normal min-[641px]:text-[16px]">{levelNames[level - 1]}</strong></div><span className="text-[14px] font-bold text-[#8a9e8d] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:text-[#6c5970]">{unlocked ? `${done}/${levelCases.length}` : <LockKeyhole size={15} aria-label="Locked" />}</span></div>
                    <div className="mt-[10px] h-1 overflow-hidden rounded bg-[#edf1e9] [[data-theme=dark]_&]:bg-[#555b58]"><span className="block h-full rounded bg-[#83aa87]" style={{ width: `${done / levelCases.length * 100}%` }} /></div>
                    <div className="mt-[10px] flex gap-1 min-[641px]:gap-[6px]">{levelCases.map((item) => <button key={item.id} disabled={!unlocked} onClick={() => openCase(item.id)} className={`grid h-[27px] w-[26px] cursor-pointer place-items-center rounded-[4px] border text-[14px] font-bold min-[641px]:w-[29px] disabled:cursor-not-allowed ${focusStyles} ${!unlocked ? "border-[#e1e9df] bg-[#f3f5f0] text-[#bdc9bc] [[data-theme=dark]_&]:border-[#4c514e] [[data-theme=dark]_&]:bg-[#363a38] [[data-theme=dark]_&]:text-[#9daaa0] [[data-theme=rainbow]_&]:border-[#d6c3e4] [[data-theme=rainbow]_&]:bg-[#f2eaf2] [[data-theme=rainbow]_&]:text-[#8a7e8d]" : caseId === item.id ? "border-[#9ebca1] bg-[#e4efe1] text-[#718e76] [[data-theme=dark]_&]:border-[#a3c2a7] [[data-theme=dark]_&]:bg-[#52635a] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:border-[#d6c3e4] [[data-theme=rainbow]_&]:bg-[#ddc7ee] [[data-theme=rainbow]_&]:text-[#503d61]" : "border-[#e1e9df] bg-[#f8faf6] text-[#718e76] hover:border-[#9ebca1] hover:bg-[#e4efe1] [[data-theme=dark]_&]:border-[#69716d] [[data-theme=dark]_&]:bg-[#414449] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=dark]_&]:hover:border-[#a3c2a7] [[data-theme=dark]_&]:hover:bg-[#52635a] [[data-theme=rainbow]_&]:border-[#d6c3e4] [[data-theme=rainbow]_&]:bg-[#efe3f8] [[data-theme=rainbow]_&]:text-[#503d61] [[data-theme=rainbow]_&]:hover:bg-[#ddc7ee]"}`} aria-label={`${results[item.id] ? "Replay" : "Open"} case ${item.id}: ${item.title}`}>{results[item.id] ? <Check size={13} /> : String(item.id).padStart(2, "0")}</button>)}</div>
                  </div>;
                })}
              </div>
            </section>
            <section id="badges" className={`mt-5 ${sectionBorder}`} aria-labelledby="badges-title"><h3 id="badges-title" className={sectionHeading}>Badges to collect</h3><p className={sectionCopy}>Careful detective work deserves a reward.</p><div className="mt-[15px] grid grid-cols-3 gap-[6px] max-[1000px]:max-w-[400px]">{badges.map((badge) => <div className="text-center" key={badge.title}><div className={`relative mx-auto grid size-[38px] place-items-center rounded-full border [&>svg]:w-[19px] ${badge.earned ? "border-[#efdba8] bg-[#fbefd0] text-[#b98d49] [[data-theme=dark]_&]:border-[#aa925b] [[data-theme=dark]_&]:bg-[#594f32] [[data-theme=dark]_&]:text-[#f0d182]" : "border-[#dce5d8] bg-[#ebf0e8] text-[#adbdad] [[data-theme=dark]_&]:border-[#69716d] [[data-theme=dark]_&]:bg-[#414449] [[data-theme=dark]_&]:text-[#bac8ba]"}`}>{badge.icon}{badge.earned && <span className="absolute -right-[2px] -bottom-[2px] grid size-[15px] place-items-center rounded-full bg-[#789a7d] text-white"><Check size={10} /></span>}</div><strong className="mt-[6px] block text-[14px] text-[#536e59] [[data-theme=dark]_&]:text-[#b7ddc1]">{badge.title}</strong><small className="mt-1 block text-[12px] leading-[1.35] text-[#5e7262] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:text-[#405b50]">{badge.earned ? "EARNED" : badge.description}</small></div>)}</div></section>
            <p className="mt-5 text-[12px] leading-[1.6] font-extrabold tracking-[.5px] text-[#607565] [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:text-[#405b50]">✳ &nbsp; YOUR PROGRESS IS SAVED IN THIS BROWSER.</p>
          </aside>
        </div>
      </main>
      <footer className="flex items-center justify-between gap-[15px] border-t border-[#e3e8de] px-5 py-[23px] min-[641px]:px-[6.1%] [[data-theme=dark]_&]:border-[#555b58] [[data-theme=rainbow]_&]:border-[#cbb4c9]"><a className={`font-[Georgia,serif] text-[17px] font-bold tracking-[-.7px] ${focusStyles}`} href="#top">sentence sleuth<span className="text-[#d78c59]">.</span></a><p className="hidden text-[12px] font-extrabold tracking-[1px] text-[#607565] min-[641px]:block [[data-theme=dark]_&]:text-[#c1cac2] [[data-theme=rainbow]_&]:text-[#405b50]">MADE FOR CURIOUS MINDS AND LITTLE DISCOVERIES.</p></footer>
    </div>
  );
}
