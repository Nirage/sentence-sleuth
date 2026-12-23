export type Mistake = {
  answer: string;
  options: string[];
  explanation: string;
};

export type Word = {
  text: string;
  mistake?: Mistake;
};

export type Case = {
  id: number;
  title: string;
  category: string;
  level: number;
  words: Word[];
  hint: string;
};

export const cases: Case[] = [
  {
    id: 1, title: "A Walk in the Park", category: "COMMON MIX-UPS", level: 1,
    hint: "Look out for words that sound the same but have different meanings.",
    words: [
      { text: "Their", mistake: { answer: "They’re", options: ["There", "They’re", "Their"], explanation: "They’re is short for ‘they are’." } },
      { text: "going" },
      { text: "too", mistake: { answer: "to", options: ["two", "too", "to"], explanation: "To tells us where they’re going; too means ‘also’ or ‘more than enough’." } },
      { text: "the" }, { text: "park." },
    ],
  },
  {
    id: 2, title: "The Missing Piece", category: "SPELLING", level: 1,
    hint: "This word has ‘a rat’ hiding in the middle: sep-a-rat-e!",
    words: [
      { text: "Please" }, { text: "seperate", mistake: { answer: "separate", options: ["separate", "seperate", "seperete"], explanation: "Separate is spelled with an ‘a’ in the middle: sep-a-rate." } },
      { text: "the" }, { text: "puzzle" }, { text: "pieces." },
    ],
  },
  {
    id: 3, title: "A Basket of Apples", category: "GRAMMAR", level: 1,
    hint: "Make sure the verb agrees with the person doing the action.",
    words: [
      { text: "She" }, { text: "have", mistake: { answer: "has", options: ["have", "has", "having"], explanation: "With ‘she’, use ‘has’ rather than ‘have’." } },
      { text: "a" }, { text: "basket" }, { text: "of" }, { text: "apples." },
    ],
  },
  {
    id: 4, title: "The Clever Cat", category: "PUNCTUATION", level: 2,
    hint: "The ball belongs to one cat. What punctuation shows ownership?",
    words: [
      { text: "The" }, { text: "cats", mistake: { answer: "cat’s", options: ["cats", "cat’s", "cats’"], explanation: "Cat’s uses an apostrophe to show that the ball belongs to one cat." } },
      { text: "ball" }, { text: "rolled" }, { text: "away." },
    ],
  },
  {
    id: 5, title: "The School Trip", category: "SPELLING", level: 2,
    hint: "This tricky word has one ‘c’ and two ‘s’s.",
    words: [
      { text: "A" }, { text: "coat" }, { text: "is" },
      { text: "neccessary", mistake: { answer: "necessary", options: ["neccessary", "necesary", "necessary"], explanation: "Necessary has one ‘c’ and two ‘s’s: think ‘one collar, two sleeves’." } },
      { text: "for" }, { text: "the" }, { text: "trip." },
    ],
  },
  {
    id: 6, title: "Yesterday’s Adventure", category: "GRAMMAR", level: 2,
    hint: "Yesterday tells you that this action happened in the past.",
    words: [
      { text: "Yesterday," }, { text: "we" },
      { text: "go", mistake: { answer: "went", options: ["go", "went", "going"], explanation: "Went is the past tense of go, so it matches ‘yesterday’." } },
      { text: "to" }, { text: "the" }, { text: "museum." },
    ],
  },
  {
    id: 7, title: "A Place to Stay", category: "SPELLING", level: 3,
    hint: "There’s room for two ‘c’s and two ‘m’s in this word.",
    words: [
      { text: "Our" },
      { text: "accomodation", mistake: { answer: "accommodation", options: ["accomodation", "accommodation", "acommodation"], explanation: "Accommodation has two ‘c’s and two ‘m’s." } },
      { text: "was" }, { text: "near" }, { text: "the" }, { text: "beach." },
    ],
  },
  {
    id: 8, title: "The Secret Message", category: "PUNCTUATION", level: 3,
    hint: "A comma introduces the exact words spoken, which need speech marks around them.",
    words: [
      { text: "Maya" },
      { text: "said", mistake: { answer: "said,", options: ["said", "said,", "said."], explanation: "Use a comma to introduce the words Maya says." } },
      { text: "hello.", mistake: { answer: "“hello.”", options: ["hello.", "“hello.”", "hello”."], explanation: "Speech marks go around the exact words spoken, including the full stop." } },
    ],
  },
  {
    id: 9, title: "The Prize Winners", category: "GRAMMAR", level: 3,
    hint: "Try the sentence without ‘Sam and’. Which pronoun sounds right?",
    words: [
      { text: "Sam" }, { text: "and" },
      { text: "me", mistake: { answer: "I", options: ["me", "I", "my"], explanation: "Use ‘I’ as part of the subject: ‘I won’, not ‘me won’." } },
      { text: "won" }, { text: "the" }, { text: "prize." },
    ],
  },
];

export type Result = { mistakes: number; corrections: number };
export type Results = Record<number, Result>;

export const levelNames = ["Rookie", "Super Sleuth", "Master Detective"];

export function isUnlocked(level: number, results: Results): boolean {
  return level === 1 || cases.filter((item) => item.level < level).every((item) => Boolean(results[item.id]));
}

export function accuracy(results: Results): number {
  const entries = Object.values(results);
  const corrections = entries.reduce((sum, result) => sum + result.corrections, 0);
  const mistakes = entries.reduce((sum, result) => sum + result.mistakes, 0);
  return corrections + mistakes === 0 ? 0 : Math.round((corrections / (corrections + mistakes)) * 100);
}
