import React, { useState, useMemo } from 'react';
import { Card, PageHeader, Badge } from '../components/UI';
import { GLOSSARY_ENTRIES, GlossaryEntry } from '../api/client';

export const GlossaryPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const categories = ['ALL', 'Market & Risk', 'Technical & Analytics', 'Blockchain', 'ML & Big Data'];

  const filteredEntries: GlossaryEntry[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter((entry) => {
      const matchesCategory = selectedCategory === 'ALL' || entry.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        entry.termEn.toLowerCase().includes(q) ||
        entry.termAr.toLowerCase().includes(q) ||
        entry.definitionEn.toLowerCase().includes(q) ||
        entry.meaningAr.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div>
      <PageHeader
        title="Bilingual Financial & Technical Glossary"
        subtitle="Searchable reference for market, blockchain, analytics, and ML terminology in English and Arabic."
      />

      <Card
        title="البحث في المصطلحات (Search by English Term or Arabic Meaning)"
        subtitle={`Showing ${filteredEntries.length} of ${GLOSSARY_ENTRIES.length} verified terms`}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <label htmlFor="glossary-search-input" style={{ fontSize: '14px', fontWeight: 600, color: '#2d3748' }}>
            ابحث بالإنجليزية أو العربية (Search Term):
          </label>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input
              id="glossary-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="مثال: Volatility أو التذبذب أو Gwei أو Parquet..."
              style={{
                flex: 1,
                minWidth: '240px',
                padding: '10px 12px',
                borderRadius: '6px',
                border: '1px solid #cbd5e0',
                fontSize: '14px',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{
                  padding: '10px 14px',
                  backgroundColor: '#4a5568',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Clear
              </button>
            )}
          </div>

          <div role="group" aria-label="Filter Glossary by Category" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e0',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  backgroundColor: selectedCategory === cat ? '#1a202c' : '#ffffff',
                  color: selectedCategory === cat ? '#ffffff' : '#2d3748',
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {filteredEntries.length === 0 ? (
        <Card title="لا توجد نتائج مطابقة (No Matching Terms)">
          <p style={{ margin: '0 0 12px 0', color: '#4a5568' }}>
            لم يتم العثور على مصطلح يطابق عبارة البحث &quot;{searchQuery}&quot;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('ALL');
            }}
            style={{
              padding: '8px 14px',
              backgroundColor: '#2b6cb0',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            إظهار جميع المصطلحات
          </button>
        </Card>
      ) : (
        <div className="two-col-grid">
          {filteredEntries.map((item) => (
            <div
              key={item.id}
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '18px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                <Badge type="info" text={item.category} />
                <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#2b6cb0' }}>{item.termAr}</span>
              </div>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#1a202c' }}>{item.termEn}</h3>
              <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#4a5568', lineHeight: 1.55 }}>
                {item.definitionEn}
              </p>
              <p style={{ margin: 0, fontSize: '13px', color: '#1a202c', lineHeight: 1.6, backgroundColor: '#f7fafc', padding: '8px 10px', borderRadius: '6px' }}>
                <strong>المعنى:</strong> {item.meaningAr}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};