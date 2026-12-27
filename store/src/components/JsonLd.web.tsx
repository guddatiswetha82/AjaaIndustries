import React from 'react';

// Adds a <script type="application/ld+json"> block. It is part of the page HTML, so search
// engines get it even from the pre-rendered file. "<" is escaped so the data can't close the tag.
export default function JsonLd({ data }: { data: object }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
