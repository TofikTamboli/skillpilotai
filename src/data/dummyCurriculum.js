export const curriculum = [
  {
    id: "html",
    module: "HTML Foundations",
    icon: "⟨/⟩",
    lessons: [
      {
        id: 1,
        title: "What is HTML?",
        duration: "12 min",
        docContent: {
          intro: "HTML (HyperText Markup Language) is the backbone of every webpage. It defines the structure and meaning of web content using a system of elements represented by tags.",
          sections: [
            {
              heading: "How HTML Works",
              body: "HTML documents are plain text files containing markup tags. A browser reads these tags and renders them into a visual interface. Every HTML document starts with a doctype declaration and contains a head and body section.",
            },
            {
              heading: "HTML Elements",
              body: "An HTML element consists of an opening tag, content, and a closing tag. For example: <p>Hello World</p>. Some elements are self-closing, like <br/> or <img/>. Elements can be nested to create structure.",
            },
            {
              heading: "Why It Matters",
              body: "Without HTML, there would be no web as we know it. Every website — from the simplest blog to complex web apps — is built on HTML. Mastering it is the essential first step toward becoming a web developer.",
            },
          ],
          resources: ["MDN Web Docs — HTML", "W3Schools HTML Tutorial", "HTML Living Standard (WHATWG)"],
        },
        videoUrl: "https://www.youtube.com/embed/UB1O30fR-EE",
        toc: ["Introduction", "How HTML Works", "HTML Elements", "Why It Matters", "Resources"],
      },
      {
        id: 2,
        title: "HTML Document Structure",
        duration: "15 min",
        docContent: {
          intro: "Every HTML page follows a consistent structure. Understanding this skeleton is critical before writing any page content.",
          sections: [
            {
              heading: "The DOCTYPE Declaration",
              body: "The <!DOCTYPE html> declaration tells the browser that this document is an HTML5 document. It must be the very first thing in your HTML file, before the <html> tag.",
            },
            {
              heading: "The <head> Element",
              body: "The <head> element contains meta-information about the document — things users don't see directly. This includes the page title, character encoding, links to stylesheets, and SEO metadata.",
            },
            {
              heading: "The <body> Element",
              body: "The <body> element contains everything visible on the page: headings, paragraphs, images, links, and more. All user-facing content lives here.",
            },
          ],
          resources: ["MDN — Document Structure", "HTML5 Boilerplate"],
        },
        videoUrl: "https://www.youtube.com/embed/salY_Sm6mv4",
        toc: ["Introduction", "DOCTYPE", "Head Element", "Body Element", "Resources"],
      },
      {
        id: 3,
        title: "Working with Text",
        duration: "18 min",
        docContent: {
          intro: "Text content forms the foundation of most web pages. HTML provides a rich set of elements for marking up text with meaning and structure.",
          sections: [
            {
              heading: "Headings",
              body: "HTML offers six levels of headings, from <h1> to <h6>. <h1> is the most important and should be used once per page. Headings create a hierarchy that helps both users and search engines understand page structure.",
            },
            {
              heading: "Paragraphs and Inline Text",
              body: "The <p> element wraps paragraphs. Inline elements like <strong>, <em>, <span>, and <a> let you style or link specific words within text without creating a new block.",
            },
          ],
          resources: ["MDN — Text Fundamentals", "HTML Text Cheatsheet"],
        },
        videoUrl: "https://www.youtube.com/embed/HJ0-fUJ-2F0",
        toc: ["Introduction", "Headings", "Paragraphs", "Inline Elements", "Resources"],
      },
    ],
    projects: [
      {
        id: "html-p1",
        title: "Personal Portfolio Webpage",
        description: "Create a simple, structured personal portfolio webpage using only semantic HTML elements. It should display your name, profile photo placeholder, bio, list of skills, and links to your social profiles.",
        difficulty: "Easy",
        outcome: "Master semantic HTML, anchors, lists, and layout structures.",
        guide: "1. Create an `index.html` file.\n2. Add the `<!DOCTYPE html>` and main html layout tags.\n3. In the header, add your name and a placeholder avatar.\n4. Use an unordered list (`<ul>`) to show your list of skills.\n5. Link your GitHub or LinkedIn profile using the anchor (`<a>`) tag."
      },
      {
        id: "html-p2",
        title: "Gourmet Recipe Showcase Page",
        description: "Design a webpage detailing a specific culinary recipe, structuring it with distinct descriptive sections for ingredients, preparation steps, baking times, and additional nutrition facts.",
        difficulty: "Easy",
        outcome: "Leverage ordered/unordered lists, bold/italic markup, tables, and blockquotes.",
        guide: "1. Create a heading with the recipe name.\n2. Use an unordered list for the list of ingredients.\n3. Use an ordered list (`<ol>`) to outline step-by-step cooking instructions.\n4. Embed an image of the recipe dish.\n5. Use an HTML `<table>` to show nutritional info (calories, proteins, fats)."
      }
    ]
  },
  {
    id: "css",
    module: "CSS Foundations",
    icon: "✦",
    lessons: [
      {
        id: 4,
        title: "Intro to CSS",
        duration: "14 min",
        docContent: {
          intro: "CSS (Cascading Style Sheets) controls the visual presentation of HTML elements. While HTML creates structure, CSS brings that structure to life with color, layout, typography, and animation.",
          sections: [
            {
              heading: "The CSS Syntax",
              body: "CSS rules consist of a selector, which targets HTML elements, and a declaration block containing property-value pairs. For example: p { color: red; font-size: 16px; }",
            },
            {
              heading: "Three Ways to Add CSS",
              body: "You can add CSS inline (using the style attribute), internally (using a <style> tag in the HTML head), or externally (linking a separate .css file). External stylesheets are the best practice for maintainability.",
            },
          ],
          resources: ["MDN — CSS First Steps", "CSS-Tricks", "Kevin Powell YouTube Channel"],
        },
        videoUrl: "https://www.youtube.com/embed/1PnVor36_40",
        toc: ["Introduction", "CSS Syntax", "Adding CSS", "Resources"],
      },
      {
        id: 5,
        title: "The Box Model",
        duration: "20 min",
        docContent: {
          intro: "Every element in HTML is a box. The CSS box model defines how the size of that box is calculated, and how elements relate to each other in space.",
          sections: [
            {
              heading: "Content, Padding, Border, Margin",
              body: "The box model has four layers: content (the actual element), padding (space inside the border), border (the edge of the element), and margin (space outside the border). Each can be controlled independently.",
            },
            {
              heading: "box-sizing",
              body: "By default, width/height applies only to the content. With box-sizing: border-box, the width includes padding and border — which is almost always the behavior you want and is considered modern best practice.",
            },
          ],
          resources: ["MDN — Box Model", "CSS Box Model Interactive Guide"],
        },
        videoUrl: "https://www.youtube.com/embed/rIO5326FgPE",
        toc: ["Introduction", "Four Layers", "box-sizing", "Resources"],
      },
    ],
    projects: [
      {
        id: "css-p1",
        title: "Responsive Tech Blog Layout",
        description: "Style a multi-section blog homepage with an attractive custom navbar, card elements representing blog posts, and sidebar panels.",
        difficulty: "Medium",
        outcome: "Master the CSS box model, custom flexbox layouts, hover states, and typography styles.",
        guide: "1. Build an HTML skeleton with header, main content grids, sidebars, and footer.\n2. Write a styles.css file styling headers, borders, margins, and padding.\n3. Add dynamic animations on card hovers (e.g. scale up, border color glows).\n4. Utilize Flexbox to align navbar entries and structure content columns."
      },
      {
        id: "css-p2",
        title: "Modern Glassmorphism Dashboard Page",
        description: "Build a sleek, interactive mock analytics landing panel utilizing advanced glassmorphism filters, gradients, and shadow metrics.",
        difficulty: "Medium",
        outcome: "Acquire proficiency in box-shadows, gradients, backdrop-filter styling, and responsive layout wraps.",
        guide: "1. Establish a colorful background pattern (gradient gradients work best).\n2. Apply `backdrop-filter: blur(12px)` and translucent backgrounds (`rgba(255,255,255,0.05)`) on the card panels.\n3. Render sleek, thin borders to complete the frosted-glass aesthetic.\n4. Align status widgets dynamically using a grid wrap system."
      }
    ]
  },
  {
    id: "js",
    module: "JavaScript Basics",
    icon: "{}",
    lessons: [
      {
        id: 6,
        title: "What is JavaScript?",
        duration: "16 min",
        docContent: {
          intro: "JavaScript is the programming language of the web. It makes pages dynamic and interactive — from form validation to complex single-page applications and server-side logic.",
          sections: [
            {
              heading: "JavaScript's Role",
              body: "While HTML defines structure and CSS handles styling, JavaScript controls behavior. It can respond to user actions, update content dynamically, communicate with servers, and manipulate the DOM in real time.",
            },
            {
              heading: "Running JavaScript",
              body: "JavaScript runs directly in the browser — no compilation needed. You can embed it in HTML using a <script> tag or link an external .js file. It also runs on servers using Node.js.",
            },
          ],
          resources: ["MDN — JavaScript Guide", "javascript.info", "Eloquent JavaScript (Free Book)"],
        },
        videoUrl: "https://www.youtube.com/embed/W6NZfCO5SIk",
        toc: ["Introduction", "JS Role", "Running JS", "Resources"],
      },
      {
        id: 7,
        title: "Variables & Data Types",
        duration: "22 min",
        docContent: {
          intro: "Variables are containers for storing data. JavaScript has several built-in data types, and understanding them is the foundation of programming logic.",
          sections: [
            {
              heading: "let, const, var",
              body: "Use const for values that won't change, let for values that will. Avoid var — it has confusing scope behavior. Modern JavaScript (ES6+) relies almost entirely on let and const.",
            },
            {
              heading: "Primitive Types",
              body: "JavaScript has six primitive types: string, number, boolean, null, undefined, and symbol. Objects and arrays are reference types. Knowing the difference matters for how values are compared and passed around.",
            },
          ],
          resources: ["MDN — Variables", "javascript.info — Data Types"],
        },
        videoUrl: "https://www.youtube.com/embed/edlFjlzxkSI",
        toc: ["Introduction", "let/const/var", "Primitive Types", "Resources"],
      },
    ],
    projects: [
      {
        id: "js-p1",
        title: "Interactive Countdown Clock",
        description: "Implement a customizable timer interface that allows inputs in seconds/minutes and displays a counts-down timer with live progress triggers.",
        difficulty: "Medium",
        outcome: "Master DOM manipulation, event listeners, intervals (`setInterval`), and parse-logic.",
        guide: "1. Create input fields and click triggers in HTML.\n2. In JavaScript, add event listeners to capture input values.\n3. Write a countdown handler utilizing `setInterval` to reduce time variables every second.\n4. Update text nodes in the DOM to reflect minutes and seconds remaining, stopping at zero."
      },
      {
        id: "js-p2",
        title: "Dynamic Smart-Task Board",
        description: "Create an interactive todo list with features to add items, tag items by category, filter tasks, and store items locally.",
        difficulty: "Medium",
        outcome: "Develop custom event systems, array filters, data structures, and persistent storage hooks.",
        guide: "1. Establish array data models representing tasks with completion booleans.\n2. Write methods to push new tasks and remove specific indices.\n3. Map arrays to HTML lists dynamically inside the container.\n4. Hook up `localStorage.setItem` and `getItem` to persist data on browser reloads."
      }
    ]
  },
  {
    id: "git",
    module: "Git & Version Control",
    icon: "⎇",
    lessons: [
      {
        id: 8,
        title: "Introduction to Git",
        duration: "18 min",
        docContent: {
          intro: "Git is a distributed version control system that tracks changes in your code over time. It's an essential tool for every developer, enabling collaboration, history tracking, and safe experimentation.",
          sections: [
            {
              heading: "Why Git?",
              body: "Without version control, managing code history is chaotic. Git allows you to save snapshots of your project (commits), revert to previous states, branch off for experiments, and merge work from multiple contributors seamlessly.",
            },
            {
              heading: "Key Concepts",
              body: "Repository (repo): the project folder tracked by Git. Commit: a saved snapshot. Branch: an independent line of development. Remote: a version of your repo hosted online (e.g., GitHub). These four concepts cover 90% of everyday Git work.",
            },
          ],
          resources: ["Git Official Documentation", "GitHub Docs", "Oh My Git! (Interactive Game)"],
        },
        videoUrl: "https://www.youtube.com/embed/RGOj5yH7evk",
        toc: ["Introduction", "Why Git", "Key Concepts", "Resources"],
      },
    ],
    projects: [
      {
        id: "git-p1",
        title: "First GitHub Repository Setup",
        description: "Initialize a local git repository, commit files, create a new GitHub repository, and push the local branch up to the remote host.",
        difficulty: "Easy",
        outcome: "Command Line Git utilities, basic commands (`git init`, `add`, `commit`, `remote add`, `push`).",
        guide: "1. Run `git init` in a fresh project directory.\n2. Create a basic readme file.\n3. Run `git add .` followed by `git commit -m 'initial commit'`.\n4. Create a repository on your GitHub dashboard.\n5. Link the remote URL and push using `git push -u origin main`."
      },
      {
        id: "git-p2",
        title: "Collab Merge Conflict Simulation",
        description: "Simulate a merge conflict scenario by editing identical lines on separate branches, and step through the process to manually resolve, re-stage, and commit.",
        difficulty: "Medium",
        outcome: "Branching protocols (`git branch`, `git checkout`), merge mechanisms, and conflict resolution details.",
        guide: "1. Create a branch `feature-a` and modify line 3 of your readme. Commit it.\n2. Checkout `main` and make a conflicting edit on line 3 of the same file. Commit it.\n3. Run `git merge feature-a` to trigger a conflict.\n4. Open the file, resolve the conflict markings, save.\n5. Run `git add .` and `git commit` to complete the merge."
      }
    ]
  },
];
