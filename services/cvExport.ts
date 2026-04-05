import { Share, Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import { Document, Packer, Paragraph, TextRun, Table, TableCell, TableRow, HeadingLevel, AlignmentType, convertInchesToTwip } from 'docx';
import { FullCV } from '../types/cv';

const formatDate = (d: string) => {
  if (!d) return '';
  if (d === 'sekarang') return 'Sekarang';
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const parts = d.split('-');
  if (parts.length === 2) {
    const m = parseInt(parts[1], 10);
    return `${months[m - 1] ?? ''} ${parts[0]}`;
  }
  return d;
};

// ── Plain Text (ATS) ─────────────────────────────────────────────────────────

export const generateCVText = (cv: FullCV): string => {
  const { personal: p, experience: e } = cv;
  const fullName = `${p.firstName} ${p.lastName}`.trim();
  const lines: string[] = [];
  const section = (t: string) => { lines.push(''); lines.push(t.toUpperCase()); lines.push('─'.repeat(40)); };

  lines.push(fullName);
  if (p.desiredPosition) lines.push(p.desiredPosition);
  if (p.email)    lines.push(p.email);
  if (p.phone)    lines.push(p.phone);
  if (p.city)     lines.push(p.city);
  if (p.linkedin) lines.push(p.linkedin);
  if (p.website)  lines.push(p.website);

  if (e.profile) { section('Profil'); lines.push(e.profile); }

  if (e.workExperiences.length > 0) {
    section('Pengalaman Kerja');
    e.workExperiences.forEach(w => {
      lines.push(`${w.position} | ${w.company}${w.city ? `, ${w.city}` : ''}`);
      lines.push(`${formatDate(w.startDate)} – ${formatDate(w.endDate) || 'Sekarang'}`);
      if (w.description) lines.push(w.description);
      lines.push('');
    });
  }

  if (e.educations.length > 0) {
    section('Pendidikan');
    e.educations.forEach(ed => {
      lines.push(`${ed.degree} | ${ed.school}${ed.city ? `, ${ed.city}` : ''}`);
      lines.push(`${formatDate(ed.startDate)} – ${formatDate(ed.endDate) || 'Sekarang'}`);
      if (ed.description) lines.push(ed.description);
      lines.push('');
    });
  }

  if (e.skills.length > 0) { section('Keahlian'); lines.push(e.skills.map(s => `${s.name} (${s.level})`).join(', ')); }
  if (e.languages.length > 0) { section('Bahasa'); e.languages.forEach(l => lines.push(`${l.name} — ${l.level}`)); }

  if (e.certificates.length > 0) {
    section('Sertifikat / Kursus');
    e.certificates.forEach(c => {
      lines.push(`${c.name} | ${c.organizer}`);
      lines.push(`${formatDate(c.startDate)}${c.endDate ? ` – ${formatDate(c.endDate)}` : ''}`);
      if (c.description) lines.push(c.description);
      lines.push('');
    });
  }

  if (e.achievements.length > 0) { section('Pencapaian'); e.achievements.forEach(a => lines.push(`${a.name} — ${a.organizer}${a.date ? ` (${a.date})` : ''}`)); }
  if (e.interests.length > 0) { section('Minat'); lines.push(e.interests.join(', ')); }

  return lines.join('\n');
};

// ── RTF (Word-compatible) ────────────────────────────────────────────────────

const esc = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/\{/g, '\\{').replace(/\}/g, '\\}')
   .replace(/[^\x00-\x7F]/g, c => `\\u${c.charCodeAt(0)}?`);

const bold   = (s: string) => `{\\b ${esc(s)}}`;
const italic = (s: string) => `{\\i ${esc(s)}}`;
const h1     = (s: string) => `{\\pard\\sb200\\sa60\\b\\fs28 ${esc(s)}\\par}`;
const h2     = (s: string) => `{\\pard\\sb180\\sa40\\b\\fs22\\ul ${esc(s)}\\ulnone\\par}`;
const para   = (s: string) => `{\\pard\\sa60\\fs20 ${esc(s)}\\par}`;
const line   = ()           => `{\\pard\\brdrb\\brdrs\\brdrw10\\brdr0 \\par}`;

export const generateCVRtf = (cv: FullCV): string => {
  const { personal: p, experience: e } = cv;
  const fullName = `${p.firstName} ${p.lastName}`.trim();
  const parts: string[] = [];

  // RTF header
  parts.push('{\\rtf1\\ansi\\deff0');
  parts.push('{\\fonttbl{\\f0\\froman\\fcharset0 Times New Roman;}{\\f1\\fswiss\\fcharset0 Arial;}}');
  parts.push('{\\colortbl;\\red10\\green126\\blue164;}'); // color1 = #0a7ea4

  // Name + position
  parts.push(`{\\pard\\qc\\sb200\\b\\fs36 ${esc(fullName)}\\par}`);
  if (p.desiredPosition) {
    parts.push(`{\\pard\\qc\\sb40\\sa80\\cf1\\b\\fs22 ${esc(p.desiredPosition)}\\par}`);
  }

  // Contact line
  const contacts = [p.email, p.phone, p.city, p.linkedin, p.website].filter(Boolean);
  if (contacts.length) {
    parts.push(`{\\pard\\qc\\sa120\\fs18 ${contacts.map(esc).join('  |  ')}\\par}`);
  }

  parts.push(line());

  // Profile
  if (e.profile) {
    parts.push(h2('PROFIL'));
    parts.push(para(e.profile));
  }

  // Work Experience
  if (e.workExperiences.length > 0) {
    parts.push(h2('PENGALAMAN KERJA'));
    e.workExperiences.forEach(w => {
      const dateStr = `${formatDate(w.startDate)} – ${formatDate(w.endDate) || 'Sekarang'}`;
      parts.push(`{\\pard\\sb100\\sa20\\fs20 ${bold(w.position)}\\tab\\tab ${esc(dateStr)}\\par}`);
      parts.push(`{\\pard\\sa40\\fs20 ${italic(`${w.company}${w.city ? `, ${w.city}` : ''}`)}\\par}`);
      if (w.description) parts.push(para(w.description));
    });
  }

  // Education
  if (e.educations.length > 0) {
    parts.push(h2('PENDIDIKAN'));
    e.educations.forEach(ed => {
      const dateStr = `${formatDate(ed.startDate)} – ${formatDate(ed.endDate) || 'Sekarang'}`;
      parts.push(`{\\pard\\sb100\\sa20\\fs20 ${bold(ed.degree)}\\tab\\tab ${esc(dateStr)}\\par}`);
      parts.push(`{\\pard\\sa40\\fs20 ${italic(`${ed.school}${ed.city ? `, ${ed.city}` : ''}`)}\\par}`);
      if (ed.description) parts.push(para(ed.description));
    });
  }

  // Skills
  if (e.skills.length > 0) {
    parts.push(h2('KEAHLIAN'));
    parts.push(para(e.skills.map(s => `${s.name} (${s.level})`).join('   •   ')));
  }

  // Languages
  if (e.languages.length > 0) {
    parts.push(h2('BAHASA'));
    parts.push(para(e.languages.map(l => `${l.name} — ${l.level}`).join('   •   ')));
  }

  // Certificates
  if (e.certificates.length > 0) {
    parts.push(h2('SERTIFIKAT / KURSUS'));
    e.certificates.forEach(c => {
      const dateStr = `${formatDate(c.startDate)}${c.endDate ? ` – ${formatDate(c.endDate)}` : ''}`;
      parts.push(`{\\pard\\sb100\\sa20\\fs20 ${bold(c.name)}\\tab\\tab ${esc(dateStr)}\\par}`);
      parts.push(`{\\pard\\sa40\\fs20 ${italic(c.organizer)}\\par}`);
      if (c.description) parts.push(para(c.description));
    });
  }

  // Achievements
  if (e.achievements.length > 0) {
    parts.push(h2('PENCAPAIAN'));
    e.achievements.forEach(a => {
      parts.push(para(`• ${a.name} — ${a.organizer}${a.date ? ` (${a.date})` : ''}`));
    });
  }

  // Interests
  if (e.interests.length > 0) {
    parts.push(h2('MINAT'));
    parts.push(para(e.interests.join('   •   ')));
  }

  parts.push('}');
  return parts.join('\n');
};


// ── DOCX (Word) ──────────────────────────────────────────────────────────────

export const generateCVDocx = (cv: FullCV) => {
  const { personal: p, experience: e } = cv;
  const fullName = `${p.firstName} ${p.lastName}`.trim();
  const sections: Paragraph[] = [];

  // Header
  sections.push(
    new Paragraph({
      children: [
        new TextRun({
          text: fullName,
          bold: true,
          size: 32,
        }),
      ],
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 100 },
      alignment: AlignmentType.CENTER,
    })
  );

  if (p.desiredPosition) {
    sections.push(
      new Paragraph({
        children: [
          new TextRun({
            text: p.desiredPosition,
            size: 24,
            color: '0a7ea4',
            bold: true,
          }),
        ],
        spacing: { after: 200 },
        alignment: AlignmentType.CENTER,
      })
    );
  }

  // Contact info
  const contacts: string[] = [];
  if (p.email)    contacts.push(p.email);
  if (p.phone)    contacts.push(p.phone);
  if (p.city)     contacts.push(p.city);
  if (p.linkedin) contacts.push(`LinkedIn: ${p.linkedin}`);
  if (p.website)  contacts.push(`Website: ${p.website}`);

  if (contacts.length > 0) {
    sections.push(
      new Paragraph({
        children: [
          new TextRun({
            text: contacts.join('  |  '),
            size: 20,
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 300 },
      })
    );
  }

  // Profile
  if (e.profile) {
    sections.push(
      new Paragraph({
        children: [
          new TextRun({
            text: 'PROFIL',
            bold: true,
            size: 24,
          }),
        ],
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 100 },
        border: { bottom: { color: '0a7ea4', space: 1, style: 'single', size: 12 } },
      })
    );
    sections.push(
      new Paragraph({
        text: e.profile,
        size: 22,
        spacing: { after: 200 },
      })
    );
  }

  // Work Experience
  if (e.workExperiences.length > 0) {
    sections.push(
      new Paragraph({
        text: 'PENGALAMAN KERJA',
        heading: HeadingLevel.HEADING_2,
        bold: true,
        size: 24,
        spacing: { before: 200, after: 100 },
        border: { bottom: { color: '0a7ea4', space: 1, style: 'single', size: 12 } },
      })
    );
    e.workExperiences.forEach(w => {
      sections.push(
        new Paragraph({
          text: w.position,
          bold: true,
          size: 22,
          spacing: { before: 100, after: 50 },
        })
      );
      sections.push(
        new Paragraph({
          text: `${w.company}${w.city ? `, ${w.city}` : ''}`,
          italic: true,
          size: 20,
          color: '0a7ea4',
          spacing: { after: 50 },
        })
      );
      sections.push(
        new Paragraph({
          text: `${formatDate(w.startDate)} – ${formatDate(w.endDate) || 'Sekarang'}`,
          size: 20,
          spacing: { after: 100 },
        })
      );
      if (w.description) {
        sections.push(
          new Paragraph({
            text: w.description,
            size: 22,
            spacing: { after: 200 },
          })
        );
      }
    });
  }

  // Education
  if (e.educations.length > 0) {
    sections.push(
      new Paragraph({
        text: 'PENDIDIKAN',
        heading: HeadingLevel.HEADING_2,
        bold: true,
        size: 24,
        spacing: { before: 200, after: 100 },
        border: { bottom: { color: '0a7ea4', space: 1, style: 'single', size: 12 } },
      })
    );
    e.educations.forEach(ed => {
      sections.push(
        new Paragraph({
          text: ed.degree,
          bold: true,
          size: 22,
          spacing: { before: 100, after: 50 },
        })
      );
      sections.push(
        new Paragraph({
          text: `${ed.school}${ed.city ? `, ${ed.city}` : ''}`,
          italic: true,
          size: 20,
          color: '0a7ea4',
          spacing: { after: 50 },
        })
      );
      sections.push(
        new Paragraph({
          text: `${formatDate(ed.startDate)} – ${formatDate(ed.endDate) || 'Sekarang'}`,
          size: 20,
          spacing: { after: 100 },
        })
      );
      if (ed.description) {
        sections.push(
          new Paragraph({
            text: ed.description,
            size: 22,
            spacing: { after: 200 },
          })
        );
      }
    });
  }

  // Skills
  if (e.skills.length > 0) {
    sections.push(
      new Paragraph({
        text: 'KEAHLIAN',
        heading: HeadingLevel.HEADING_2,
        bold: true,
        size: 24,
        spacing: { before: 200, after: 100 },
        border: { bottom: { color: '0a7ea4', space: 1, style: 'single', size: 12 } },
      })
    );
    sections.push(
      new Paragraph({
        text: e.skills.map(s => `${s.name} (${s.level})`).join('  •  '),
        size: 22,
        spacing: { after: 200 },
      })
    );
  }

  // Languages
  if (e.languages.length > 0) {
    sections.push(
      new Paragraph({
        text: 'BAHASA',
        heading: HeadingLevel.HEADING_2,
        bold: true,
        size: 24,
        spacing: { before: 200, after: 100 },
        border: { bottom: { color: '0a7ea4', space: 1, style: 'single', size: 12 } },
      })
    );
    sections.push(
      new Paragraph({
        text: e.languages.map(l => `${l.name} (${l.level})`).join('  •  '),
        size: 22,
        spacing: { after: 200 },
      })
    );
  }

  // Certificates
  if (e.certificates.length > 0) {
    sections.push(
      new Paragraph({
        text: 'SERTIFIKAT / KURSUS',
        heading: HeadingLevel.HEADING_2,
        bold: true,
        size: 24,
        spacing: { before: 200, after: 100 },
        border: { bottom: { color: '0a7ea4', space: 1, style: 'single', size: 12 } },
      })
    );
    e.certificates.forEach(c => {
      sections.push(
        new Paragraph({
          text: c.name,
          bold: true,
          size: 22,
          spacing: { before: 100, after: 50 },
        })
      );
      sections.push(
        new Paragraph({
          text: c.organizer,
          italic: true,
          size: 20,
          color: '0a7ea4',
          spacing: { after: 50 },
        })
      );
      if (c.startDate || c.endDate) {
        sections.push(
          new Paragraph({
            text: `${formatDate(c.startDate)}${c.endDate ? ` – ${formatDate(c.endDate)}` : ''}`,
            size: 20,
            spacing: { after: 100 },
          })
        );
      }
      if (c.description) {
        sections.push(
          new Paragraph({
            text: c.description,
            size: 22,
            spacing: { after: 200 },
          })
        );
      }
    });
  }

  return new Document({ sections: [{ children: sections }] });
};

// ── Share functions ──────────────────────────────────────────────────────────

export const shareAsText = async (cv: FullCV) => {
  const text = generateCVText(cv);
  await Share.share({
    title: `CV - ${cv.personal.firstName} ${cv.personal.lastName}`,
    message: text,
  });
};

export const shareAsWord = async (cv: FullCV) => {
  try {
    // Web platform: gunakan RTF via Share
    if (Platform.OS === 'web') {
      const rtf = generateCVRtf(cv);
      await Share.share({
        title: `CV - ${cv.personal.firstName} ${cv.personal.lastName}`,
        message: rtf,
      });
    } else {
      // Native (iOS/Android) - gunakan file system dengan DOCX
      const doc = generateCVDocx(cv);
      const buffer = await Packer.toBuffer(doc);
      const fileName = `CV_${cv.personal.firstName}_${cv.personal.lastName}.docx`.replace(/\s+/g, '_');
      const filePath = `${FileSystem.cacheDirectory}${fileName}`;
      
      const base64 = buffer.toString('base64');
      await FileSystem.writeAsStringAsync(filePath, base64, { encoding: 'base64' as any });
      
      await Share.share({
        title: fileName,
        url: filePath,
        message: filePath,
      });
    }
  } catch (error) {
    console.error('Export Word error:', error);
    throw error;
  }
};

// Legacy compat
export const shareCV = shareAsText;
