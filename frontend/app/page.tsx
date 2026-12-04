"use client";

import { useEffect, useState, useRef } from "react";
import PrintingAnimation from "./components/PrintingAnimation";
import Header from "./components/Header";

// Landing page for PrintWorks3D

export default function HomePage() {
  const valueRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [visibleValues, setVisibleValues] = useState<boolean[]>([]);

  const valueBlocks = [
    {
      title: "קיימות כבר בתכנון",
      description: "גיאומטריה ידידותית לסביבה לתוצאות פרימיום עם פחות פסולת.",
    },
    {
      title: "מותאם לחומרים ממוחזרים",
      description: "ביצועים מיטביים עם פילמנט ממוחזר וידידותי לסביבה.",
    },
    {
      title: "מידול מדויק",
      description: "טופולוגיה נקייה וטולרנסים הדוקים להדפסות אמינות.",
    },
    {
      title: "STL מוכן להדפסה",
      description: "נבדק, כויל ומוכן לסלייסר מרגע ההורדה.",
    },
    {
      title: "פירוט גבוה, מעט פסולת",
      description: "משטחים חדים שחוסכים חומר בלי להתפשר על איכות.",
    },
    {
      title: "מייקרים קודם כול",
      description: "תוכנן על ידי מייקרים עבור מייקרים, עם גישה מיידית.",
    },
  ];

  useEffect(() => {
    if (valueBlocks.length === 0) return;
    setVisibleValues(Array(valueBlocks.length).fill(false));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const index = Number(
            (entry.target as HTMLDivElement).dataset.index || 0
          );
          setVisibleValues((prev) => {
            if (prev[index]) return prev;
            const next = [...prev];
            next[index] = true;
            return next;
          });
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -10% 0px" }
    );

    valueRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, [valueBlocks.length]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-start pt-24 sm:pt-28 px-4 sm:px-6">

        {/* Hero Logo */}
        <div className="text-center mb-12 sm:mb-20 mt-6 sm:mt-10 relative">
          <h1 className="flex items-center justify-center gap-2 relative">
            <PrintingAnimation />
          </h1>

          <p className="mt-4 sm:mt-5 text-ink-soft text-sm sm:text-lg max-w-xl mx-auto font-medium px-2 sm:px-0">
            מודלי STL איכותיים להדפסת תלת-ממד. עיצוב נקי. איכות גבוהה. מוכנים להדפסה.
          </p>
        </div>

        {/* Sustainability Values */}
        <section className="w-full max-w-6xl mb-20">
          <div className="rounded-3xl bg-surface border border-white px-5 py-8 sm:px-6 sm:py-12 md:px-10 md:py-14 shadow-[0_24px_60px_-20px_rgba(43,38,34,0.25)] ring-1 ring-black/5">
            <div className="max-w-2xl">
              <p className="text-xs uppercase tracking-[0.3em] text-brand font-bold">
                יצירה אחראית
              </p>
              <h2 className="mt-3 text-3xl md:text-4xl font-bold text-ink">
                דיוק בר-קיימא, איכות פרימיום
              </h2>
              <p className="mt-4 text-ink-soft text-base md:text-lg">
                אנחנו בונים מודלי STL מתוך חשיבה סביבתית – מתוכננים לבזבז פחות
                חומר ולהפיק תוצאות חדות ומדויקות.
              </p>
            </div>

            <div className="mt-6 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {valueBlocks.map((value, index) => {
                const isVisible = visibleValues[index];
                return (
                  <div
                    key={value.title}
                    ref={(node) => {
                      valueRefs.current[index] = node;
                    }}
                    data-index={index}
                    style={{
                      transitionDelay: `${index * 120}ms`,
                      animationDelay: `${index * 0.25}s`,
                    }}
                    className={[
                      "group rounded-2xl border border-line border-s-4 border-s-sage bg-surface",
                      "px-6 py-6 shadow-[0_8px_20px_-12px_rgba(43,38,34,0.25)] transition-all duration-700 ease-out",
                      "hover:-translate-y-1 hover:shadow-[0_20px_45px_-20px_rgba(43,38,34,0.5)] hover:border-s-brand",
                      "animate-[float_7s_ease-in-out_infinite]",
                      isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6",
                    ].join(" ")}
                  >
                    <h3 className="text-lg font-bold text-ink">{value.title}</h3>
                    <p className="mt-3 text-sm text-ink-soft leading-relaxed">
                      {value.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <div className="w-full max-w-md sm:max-w-none flex flex-col sm:flex-row gap-3 sm:gap-4 mb-16 sm:mb-20">
          <a
            href="/catalog"
            className="text-center bg-brand text-white font-semibold px-8 sm:px-10 py-3.5 sm:py-4 rounded-xl shadow-lg hover:shadow-2xl hover:scale-[1.03] hover:bg-brand-strong transition"
          >
            לקטלוג המודלים
          </a>

          <a
            href="#how-it-works"
            className="text-center border-2 border-ink text-ink font-semibold px-8 sm:px-10 py-3.5 sm:py-4 rounded-xl hover:bg-ink hover:text-white transition"
          >
            איך זה עובד
          </a>
        </div>

        {/* How It Works */}
        <section id="how-it-works" className="w-full max-w-6xl mb-24 scroll-mt-28">
          <div className="text-center mb-12">
            <p className="text-xs uppercase tracking-[0.3em] text-brand font-bold">איך זה עובד</p>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold text-ink">
              שתי דרכים לקבל את <span className="text-brand">ההדפסה</span> שלכם
            </h2>
            <p className="mt-4 text-ink-soft max-w-2xl mx-auto">
              בחרו מה שמתאים לכם – הביאו עיצוב משלכם או בחרו מתוך הספרייה שלנו.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">

            {/* Option 1: Bring your own model */}
            <div className="group relative rounded-3xl bg-surface border border-line p-6 sm:p-8 shadow-[0_12px_30px_-15px_rgba(43,38,34,0.3)] hover:shadow-[0_24px_50px_-20px_rgba(43,38,34,0.45)] hover:-translate-y-1 transition-all duration-300 ring-1 ring-black/5">
              <div className="flex items-center gap-3 mb-5">
                <span className="flex items-center justify-center w-10 h-10 rounded-full bg-brand text-white font-bold shadow-md">1</span>
                <span className="text-xs uppercase tracking-[0.2em] text-brand font-bold">העיצוב שלכם</span>
              </div>
              <h3 className="text-xl font-bold text-ink mb-3">
                שלחו לנו את המודל שלכם
              </h3>
              <p className="text-ink-soft mb-6 leading-relaxed">
                יש לכם קובץ STL, OBJ או קובץ תלת-ממד אחר? שלחו אותו אלינו ונדפיס אותו בציוד מקצועי, עם החומר וההגדרות המתאימים בדיוק לפרויקט שלכם.
              </p>
              <ul className="space-y-2 text-sm text-ink-soft">
                <li className="flex items-start gap-2">
                  <span className="text-sage-ink mt-0.5 font-bold">✓</span>
                  <span>כל פורמט: STL, OBJ, 3MF, STEP</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-sage-ink mt-0.5 font-bold">✓</span>
                  <span>אנחנו בוחרים את החומר וההגדרות הטובים ביותר</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-sage-ink mt-0.5 font-bold">✓</span>
                  <span>הצעת מחיר תוך 24 שעות</span>
                </li>
              </ul>
              <a
                href="/custom-request"
                className="inline-flex items-center gap-1 mt-6 text-sm font-bold text-brand hover:text-brand-strong hover:gap-2 transition-all"
              >
                לשליחת המודל ←
              </a>
            </div>

            {/* Option 2: Pick from catalog */}
            <div className="group relative rounded-3xl bg-surface border border-line p-6 sm:p-8 shadow-[0_12px_30px_-15px_rgba(43,38,34,0.3)] hover:shadow-[0_24px_50px_-20px_rgba(43,38,34,0.45)] hover:-translate-y-1 transition-all duration-300 ring-1 ring-black/5">
              <div className="flex items-center gap-3 mb-5">
                <span className="flex items-center justify-center w-10 h-10 rounded-full bg-sage-strong text-white font-bold shadow-md">2</span>
                <span className="text-xs uppercase tracking-[0.2em] text-sage-ink font-bold">הספרייה שלנו</span>
              </div>
              <h3 className="text-xl font-bold text-ink mb-3">
                בחרו מהקטלוג שלנו
              </h3>
              <p className="text-ink-soft mb-6 leading-relaxed">
                עיינו באוסף המודלים המוכנים להדפסה שלנו – דמויות, עיצוב לבית, כלים ואמנות. כל העיצובים נבדקו, עברו אופטימיזציה ומוכנים למשלוח.
              </p>
              <ul className="space-y-2 text-sm text-ink-soft">
                <li className="flex items-start gap-2">
                  <span className="text-sage-ink mt-0.5 font-bold">✓</span>
                  <span>מודלים נבחרים שנבדקו בהדפסה</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-sage-ink mt-0.5 font-bold">✓</span>
                  <span>תצוגה מקדימה בתלת-ממד לפני ההזמנה</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-sage-ink mt-0.5 font-bold">✓</span>
                  <span>הזמנה מיידית, משלוח מהיר</span>
                </li>
              </ul>
              <a
                href="/catalog"
                className="inline-flex items-center gap-1 mt-6 text-sm font-bold text-brand hover:text-brand-strong hover:gap-2 transition-all"
              >
                לקטלוג ←
              </a>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-ink-soft font-medium">
        © {new Date().getFullYear()} PrintWorks3D – כל הזכויות שמורות
      </footer>

    </div>
  );
}
