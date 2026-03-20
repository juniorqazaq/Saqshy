const fs = require('fs');

function replaceInFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    if (content.includes('http://localhost:5000')) {
        fs.writeFileSync(filePath, content.replace(/http:\/\/localhost:5000/g, 'http://localhost:5001'));
        console.log(`Updated ${filePath}`);
    }
}

const files = [
    'frontend/src/components/FraudMap.tsx',
    'frontend/src/app/[locale]/login/page.tsx',
    'frontend/src/app/[locale]/report/page.tsx',
    'frontend/src/app/[locale]/checker/page.tsx',
    'frontend/src/app/[locale]/admin/page.tsx',
    'frontend/src/app/[locale]/news/page.tsx',
    'frontend/src/app/[locale]/register/page.tsx',
    'frontend/src/app/[locale]/chat/page.tsx',
    'frontend/src/app/[locale]/dashboard/page.tsx'
];

files.forEach(f => replaceInFile('/Users/admin/fraud/' + f));
