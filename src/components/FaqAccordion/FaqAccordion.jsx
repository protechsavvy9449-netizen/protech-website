import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ChevronDownIcon } from "../ui/icons";

const FaqItem = ({ item, isOpen, onToggle, itemRef }) => {
  const panelId = `faq-panel-${item.id}`;
  const buttonId = `faq-button-${item.id}`;

  return (
    <div className="faq-item" id={item.id} ref={itemRef}>
      <h3 className="faq-item-hdr">
        <button
          id={buttonId}
          className="faq-item-btn"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span className="faq-item-q">{item.q}</span>
          <ChevronDownIcon size={16} className={`faq-item-chev${isOpen ? " is-open" : ""}`} />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={`faq-item-panel${isOpen ? " is-open" : ""}`}
        hidden={!isOpen}
      >
        <div className="faq-item-a">{item.a}</div>
      </div>
    </div>
  );
};

/**
 * FaqAccordion — deep-linkable, keyboard-operable accordion.
 *
 * Props:
 *   items   { id, q, a, category? }[]
 *   grouped boolean — render a sticky category chip row + group headings.
 *     When true, items must carry `category`; grouping preserves first-seen
 *     category order from `items` (no alphabetical resort).
 */
export const FaqAccordion = ({ items, grouped = false }) => {
  const [openId, setOpenId] = useState(null);
  const itemRefs = useRef({});
  const location = useLocation();
  const didHashOpen = useRef(false);

  useEffect(() => {
    if (didHashOpen.current) return;
    const hash = location.hash?.replace(/^#/, "");
    if (!hash) return;
    const match = items.find((it) => it.id === hash);
    if (!match) return;
    didHashOpen.current = true;
    setOpenId(hash);
    const el = itemRefs.current[hash];
    if (el) {
      requestAnimationFrame(() => {
        const headerOffset = 84;
        const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top, behavior: "smooth" });
      });
    }
  }, [location.hash, items]);

  const toggle = (id) => setOpenId((cur) => (cur === id ? null : id));

  const scrollToCategory = (category) => {
    const el = document.getElementById(`faq-cat-${category.replace(/\s+/g, "-").toLowerCase()}`);
    if (el) {
      const headerOffset = 84;
      const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  if (!grouped) {
    return (
      <div className="faq-accordion">
        {items.map((item) => (
          <FaqItem
            key={item.id}
            item={item}
            isOpen={openId === item.id}
            onToggle={() => toggle(item.id)}
            itemRef={(el) => { itemRefs.current[item.id] = el; }}
          />
        ))}
      </div>
    );
  }

  const categories = [];
  const byCategory = new Map();
  for (const item of items) {
    const cat = item.category || "General";
    if (!byCategory.has(cat)) {
      byCategory.set(cat, []);
      categories.push(cat);
    }
    byCategory.get(cat).push(item);
  }

  return (
    <div className="faq-accordion faq-accordion-grouped">
      <div className="faq-chip-row">
        {categories.map((cat) => (
          <button key={cat} className="faq-chip" onClick={() => scrollToCategory(cat)}>
            {cat}
          </button>
        ))}
      </div>
      {categories.map((cat) => (
        <div key={cat} className="faq-group" id={`faq-cat-${cat.replace(/\s+/g, "-").toLowerCase()}`}>
          <h2 className="faq-group-title">{cat}</h2>
          {byCategory.get(cat).map((item) => (
            <FaqItem
              key={item.id}
              item={item}
              isOpen={openId === item.id}
              onToggle={() => toggle(item.id)}
              itemRef={(el) => { itemRefs.current[item.id] = el; }}
            />
          ))}
        </div>
      ))}
    </div>
  );
};

export default FaqAccordion;
