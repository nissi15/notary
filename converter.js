import fs from 'fs';

const html = fs.readFileSync('notare-ivory-landing.html', 'utf8');

const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
const css = styleMatch ? styleMatch[1] : '';

let scopedCss = css
    .replace(/body\s*\{/g, '.ivory-landing-wrapper {')
    .replace(/html\s*\{/g, '.ivory-landing-html {');

fs.writeFileSync('src/pages/LandingPage.css', scopedCss, 'utf8');

const bodyMatch = html.match(/<body>([\s\S]*?)<\/body>/);
let bodyContent = bodyMatch ? bodyMatch[1] : '';

let jsx = bodyContent
    .replace(/class=/g, 'className=')
    .replace(/<br>/g, '<br />')
    .replace(/<hr>/g, '<hr />')
    .replace(/<img(.*?)>/g, (match) => {
        if (match.endsWith('/>')) return match;
        return match.slice(0, -1) + ' />';
    });

jsx = jsx.replace(/<!--([\s\S]*?)-->/g, '{/*$1*/}');

jsx = jsx.replace(/style="(.*?)"/g, (match, p1) => {
    const styles = p1.split(';').filter(s => s.trim()).map(s => {
        const [k, v] = s.split(':');
        const camelK = k.trim().replace(/-([a-z])/g, (g) => g[1].toUpperCase());
        return `${camelK}: '${v.trim()}'`;
    });
    return `style={{ ${styles.join(', ')} }}`;
});

jsx = jsx
    .replace(/stroke-width=/g, 'strokeWidth=')
    .replace(/stroke-linecap=/g, 'strokeLinecap=')
    .replace(/stroke-linejoin=/g, 'strokeLinejoin=');

// Wire up the links
jsx = jsx.replace(/<a href="#" className="nav-cta">Get Started Free<\/a>/g, '<Link to="/register" className="nav-cta">Get Started Free</Link>');
jsx = jsx.replace(/<a href="#" className="btn-black">([\s\S]*?)<\/a>/g, '<Link to="/register" className="btn-black">$1</Link>');
jsx = jsx.replace(/<a href="#" className="btn-pricing-ghost">Get Started Free<\/a>/g, '<Link to="/register" className="btn-pricing-ghost">Get Started Free</Link>');
jsx = jsx.replace(/<a href="#" className="btn-pricing-white">Start Now<\/a>/g, '<Link to="/register" className="btn-pricing-white">Start Now</Link>');
jsx = jsx.replace(/<a href="#" className="btn-pricing-ghost">Contact Us<\/a>/g, '<Link to="/register" className="btn-pricing-ghost">Contact Us</Link>');
jsx = jsx.replace(/<a href="#" className="btn-white">([\s\S]*?)<\/a>/g, '<Link to="/register" className="btn-white">$1</Link>');
jsx = jsx.replace(/<a href="#" className="nav-logo">Notare<\/a>/g, '<Link to="/" className="nav-logo">Notare</Link>');
// Replace the remaining empty a tags
jsx = jsx.replace(/<a href="#">([\s\S]*?)<\/a>/g, '<Link to="/" onClick={(e) => Object.keys(e).length }>$1</Link>');

const component = `import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

export function LandingPage() {
    useEffect(() => {
        document.body.style.background = '#F5F5F0';
        return () => {
            document.body.style.background = '';
        };
    }, []);

    return (
        <div className="ivory-landing-wrapper">
            ${jsx}
        </div>
    );
}

export default LandingPage;
`;

fs.writeFileSync('src/pages/LandingPage.tsx', component, 'utf8');
console.log('Conversion complete!');
