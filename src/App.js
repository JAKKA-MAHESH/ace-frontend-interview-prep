import React, { useState } from "react";
import styled, { ThemeProvider } from "styled-components";
import questionsData from "./questions";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from 'react-helmet';

// Responsive and modern themes!
const lightTheme = {
  background: "#f9fafc",
  card: "#fff",
  accent: "#0077ff",
  mastered: "#d4ffd5",
  bookmark: "#fff4d4",
  text: "#222"
};
const darkTheme = {
  background: "#232a32",
  card: "#252d3a",
  accent: "#4d9fff",
  mastered: "#344e37",
  bookmark: "#695c3a",
  text: "#fbfbfa"
};

// Styled components (with responsive/mobile tweaks)
const Wrapper = styled.div`
  max-width: 650px;
  margin: 40px auto;
  font-family: 'Inter', sans-serif;
  background: ${p => p.theme.background};
  min-height: 100vh;
  transition: background 0.3s;
  border-radius: 12px;
  padding: 0 32px 40px 32px;

  @media (max-width: 900px) {
    max-width: 95vw;
    margin: 2vw auto;
    padding: 0 2vw;
  }
  @media (max-width: 600px) {
    max-width: 100vw;
    margin: 0;
    padding: 4vw 2vw;
  }
`;

const Header = styled.div`
  display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px;
`;
const Title = styled.h1`
  font-size: 2.2rem; color: ${p => p.theme.accent}; margin: 0;
  @media (max-width: 600px) { font-size: 1.5rem;}
`;
const ToggleDark = styled.button`
  background: ${p => p.theme.card}; color: ${p => p.theme.accent};
  border-radius: 50%; width: 38px; height: 38px;
  border: none; box-shadow: 0 2px 6px #bbb2;
  cursor: pointer; font-size: 1.3rem;
`;

const Categories = styled.div`
  display: flex; margin-bottom: 20px; gap: 14px; flex-wrap: wrap;
`;
const CategoryBtn = styled.button`
  background: ${p => (p.active ? p.theme.accent : p.theme.card)};
  color: ${p => (p.active ? "#fff" : p.theme.text)};
  border: none; border-radius: 10px;
  padding: 9px 22px; font-size: 1rem;
  cursor: pointer; box-shadow: 0 2px 5px #bbb2;
  @media (max-width: 600px) { padding: 8px 8px; font-size: 0.93rem;}
`;

const SearchInput = styled.input`
  width: 60%; min-width: 180px;
  padding: 8px; border-radius: 8px;
  border: 1px solid #ddd; font-size: 1rem; margin-bottom: 14px;
  @media (max-width: 600px) { width: 96%; }
`;

const CardList = styled(motion.div)`
  display: flex; flex-direction: column; gap: 20px; margin-top: 14px; border-radius: 10px;
`;

const Card = styled(motion.div)`
  background: ${p => p.mastered ? p.theme.mastered : p.theme.card};
  border-radius: 15px; box-shadow: 0 4px 18px #4443;
  padding: 22px 18px; position: relative; transition: background 0.3s;
  border: ${p => p.bookmarked ? `2.5px solid ${p.theme.accent}` : "none"};

  @media (max-width: 600px) { padding: 14px 8px; font-size: 0.97rem; }
`;

const Question = styled.h3`
  margin: 12px 0 6px 0; font-size: 1.16rem; color: ${p => p.theme.text};
  @media (max-width: 600px) { font-size: 1rem;}
`;

const Answer = styled(motion.div)`
  margin-top: 8px; color: ${p => p.theme.text};
  padding-left: 8px;
`;

const TagBar = styled.div`
  display: flex; gap: 10px; margin-top: 12px; flex-wrap: wrap;
  @media (max-width: 600px) { gap: 5px;}
`;

const Tag = styled.button`
  font-size: 0.93rem;
  background: ${p => p.active ? p.theme.accent : p.theme.card};
  color: ${p => p.active ? "#fff" : p.theme.text};
  border: none; border-radius: 8px; padding: 4px 14px;
  cursor: pointer; box-shadow: 0 1px 3px #bbb2;
  @media (max-width: 600px) { font-size: 0.86rem; padding: 4px 8px;}
`;

const StatsBar = styled.div`
  display: flex; justify-content: space-between; align-items: center; margin: 35px 0 8px 0;
  @media (max-width: 600px) { flex-direction: column; gap: 13px;}
`;
const ProgressBox = styled.div`
  background: ${p => p.theme.card}; border-radius: 10px;
  padding: 16px; min-width: 180px; box-shadow: 0 1px 8px #bbb2;
  @media (max-width: 600px) { min-width: 120px; padding: 12px;}
`;

function App() {
  // App theme and UI states
  const [dark, setDark] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  // User stats: IDs for mastered/bookmarked/difficult
  const [mastered, setMastered] = useState([]);
  const [bookmarked, setBookmarked] = useState([]);
  const [difficult, setDifficult] = useState([]);
  // Show/hide answers for animation
  const [show, setShow] = useState({});

  // Build category list
  const categories = ["All", ...new Set(questionsData.map(q => q.category))];
  // Filter logic
  const filtered = questionsData.filter(q =>
    (category === "All" || q.category === category) &&
    (q.question.toLowerCase().includes(search.toLowerCase()) ||
    q.answer.toLowerCase().includes(search.toLowerCase()))
  );

  // Tag handlers
  const toggleTag = (arr, setArr, id) =>
    setArr(arr.includes(id) ? arr.filter(x => x !== id) : [...arr, id]);

  // Card animation variants
  const cardAnim = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  // Stats
  const progress = Math.round((mastered.length / questionsData.length) * 100);
  const stats = [
    { label: "Mastered", value: mastered.length },
    { label: "Bookmarked", value: bookmarked.length },
    { label: "Difficult", value: difficult.length },
    { label: "Total", value: questionsData.length }
  ];

  return (
    <ThemeProvider theme={dark ? darkTheme : lightTheme}>
      <Helmet>
        <title>Ace Interview Prep App — Top Questions for React, JS, HTML, CSS</title>
        <meta name="description" content="Master your frontend interviews with 100+ modern questions, answers, and progress tracking. Responsive and recruiter-friendly." />
        <meta property="og:title" content="Ace Interview Prep App" />
        <meta property="og:description" content="Get ready for interviews with top React, JavaScript, HTML, CSS questions—all with modern UI, dark mode, filters, and progress." />
        <meta property="og:type" content="website" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
      </Helmet>
      <Wrapper>
        <Header>
          <Title>Ace Interview Prep App</Title>
          <ToggleDark aria-label="toggle dark mode" onClick={() => setDark(x => !x)}>
            {dark ? "🌙" : "🌞"}
          </ToggleDark>
        </Header>

        <StatsBar>
          <ProgressBox>
            <div style={{ color: dark ? "#fbfbfa" : "#444", fontWeight: 500, marginBottom: 7 }}>
              Progress: <span style={{ color: darkTheme.accent }}>{progress}%</span>
            </div>
            <div style={{
              width: "100%",
              height: "8px", borderRadius: "6px", background: "#eee"
            }}>
              <div style={{
                background: "#63c174",
                height: "8px",
                width: `${progress}%`,
                transition: "width 0.4s"
              }} />
            </div>
          </ProgressBox>
          <ProgressBox>
            {stats.map(s => (
              <div key={s.label}
                style={{ fontSize: "1.1rem", marginBottom: "5px", color: dark ? "#fbfbfa" : "#222" }}>
                <b>{s.label}</b>: <span style={{ fontWeight: 600 }}>{s.value}</span>
              </div>
            ))}
          </ProgressBox>
        </StatsBar>

        <Categories>
          {categories.map(cat => (
            <CategoryBtn
              key={cat}
              active={cat === category}
              onClick={() => setCategory(cat)}
            >{cat}</CategoryBtn>
          ))}
        </Categories>

        <SearchInput
          type="text"
          placeholder="Search any question…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <CardList initial="hidden" animate="show">
          <AnimatePresence>
            {filtered.length === 0 ? (
              <Card as={motion.div} key="none" initial={{opacity:0}} animate={{opacity:1}}>
                <Question>No questions found.</Question>
              </Card>
            ) :
            filtered.map(q => (
              <Card
                key={q.id}
                mastered={mastered.includes(q.id)}
                bookmarked={bookmarked.includes(q.id)}
                as={motion.div}
                layout
                initial="hidden"
                animate="show"
                exit="hidden"
                variants={cardAnim}
              >
                <span style={{ fontWeight: 600, color: dark ? "#faaf40" : "#9971fa" }}>{q.category}</span>
                <Question>{q.question}</Question>
                <TagBar>
                  <Tag
                    aria-label="mark mastered"
                    active={mastered.includes(q.id)}
                    onClick={() => toggleTag(mastered, setMastered, q.id)}
                  >{mastered.includes(q.id) ? "✓ Mastered" : "Mark as Mastered"}</Tag>
                  <Tag
                    aria-label="bookmark"
                    active={bookmarked.includes(q.id)}
                    onClick={() => toggleTag(bookmarked, setBookmarked, q.id)}
                  >{bookmarked.includes(q.id) ? "★ Bookmarked" : "Bookmark"}</Tag>
                  <Tag
                    aria-label="mark difficult"
                    active={difficult.includes(q.id)}
                    onClick={() => toggleTag(difficult, setDifficult, q.id)}
                  >{difficult.includes(q.id) ? "❗ Difficult" : "Mark Difficult"}</Tag>
                  <Tag
                    aria-label="show answer"
                    onClick={() => setShow(s => ({...s, [q.id]: !s[q.id]}))}
                  >{show[q.id] ? "Hide Answer" : "Show Answer"}</Tag>
                </TagBar>
                <AnimatePresence>
                  {show[q.id] && (
                    <Answer as={motion.div} initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}}>
                      {q.answer}
                    </Answer>
                  )}
                </AnimatePresence>
              </Card>
            ))}
          </AnimatePresence>
        </CardList>
      </Wrapper>
    </ThemeProvider>
  );
}

export default App;
