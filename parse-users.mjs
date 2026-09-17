import fs from 'fs';

let content = fs.readFileSync('query-results-export-2026-09-13_21-09-10.csv', 'utf8').trim();
if (content.startsWith('json_agg')) {
  content = content.replace(/^json_agg\r?\n/, '');
}
if (content.startsWith('"') && content.endsWith('"')) {
  content = content.slice(1, -1).replace(/""/g, '"');
}

const users = JSON.parse(content);
console.log('Total users parsed:', users.length);
console.log('Sample user:', {
  id: users[0].id,
  email: users[0].email,
  confirmed: Boolean(users[0].email_confirmed_at),
  hasHash: Boolean(users[0].encrypted_password),
});

const jagofeed = users.filter(u => u.email && u.email.includes('jagofeed'));
console.log('Jagofeed accounts:', jagofeed.map(u => ({ email: u.email, id: u.id })));
