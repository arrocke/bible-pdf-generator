
/** @param {{ books: { bookName: string; bookCode: string; chapterCount: number }[] }} */
export function render({ books }) {
    let bookContent = renderBookIndex({ books });
    for (const book of books) {
        bookContent += renderBook(book)
    }

    return documentOutline(bookContent)
}

/** @param {{ bookName: string; bookCode: string; chapterCount: number }} */
export function renderBook({ bookName, bookCode, chapterCount, content }) {
    var bookContent = `\\newpage\\setcounter{footnote}{0}\\hypertarget{${bookCode}}{\\section*{${bookName}}}`

    for (let i = 0; i < chapterCount; i++) {
        bookContent += `\\hyperlink{${bookCode}${i+1}}{${i+1}}\n`
    }

    for (const node of content) {
        switch (node.type) {
            case 'heading': {
                bookContent += `\n\n\\sectionheading{${node.text}}\n`
                break
            }
            case 'paragraph': {
                bookContent += '\n\n';
                for (const child of node.children) {
                    switch(child.type) {
                        case 'verseNumber': {
                            if (child.verse === 1) {
                                bookContent += ` \\chapterlabel{${bookCode}}{${child.chapter}}`
                            } else {
                                bookContent += ` \\vnum{${child.verse}}`
                            }
                            break
                        }
                        case 'text': {
                            bookContent += child.text
                            break
                        }
                        case 'footnote': {
                            bookContent += `\\footnote{${child.content}} `
                        }
                    }
                }
                break
            }
        }
    }

    return bookContent
}

/** @param {{ books: { bookName: string; bookCode: string; }[] }} */
function renderBookIndex({ books }) {
    var bookContent = `\\newpage\\hypertarget{index}{\\section*{Books}}\n`

    for (const book of books) {
        bookContent += `\\hyperlink{${book.bookCode}}{${book.bookName}}\n`
    }

    return bookContent
}

/** @param {string} content */
function documentOutline(content) {
    return `\\documentclass[12pt]{article}
    \\usepackage[margin=1in]{geometry}
    \\usepackage[colorlinks=true, linkcolor=blue]{hyperref}
    \\usepackage{fancyhdr}

    \\setlength{\\parindent}{0pt}
    \\setlength{\\parskip}{0.3em}

    % Smaller verse and chapter numbers
    \\newcommand{\\vnum}[1]{{\\scriptsize #1}\\,}

    \\newcommand{\\sectionheading}[1]{\\vspace{0.7em}\\textbf{\\normalsize #1}\\par\\vspace{0.2em}}

    % Chapter label (linked back to chapter index)
    \\newcommand{\\chapterlabel}[2]{%
        \\hypertarget{#1#2}{}%
        \\hyperlink{#1}{\\vnum{#2:1}}%
    }

    \\begin{document}

    ${content}

    \\end{document}
    `
}

