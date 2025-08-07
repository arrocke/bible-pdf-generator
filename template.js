
/** @param {{ books: { bookName: string; chapterCount: number }[] }} */
export function render({ books }) {
    let bookContent = ''
    for (const book of books) {
        bookContent += renderBook(book)
    }

    return documentOutline(bookContent)
}

/** @param {{ bookName: string; chapterCount: number }} */
export function renderBook({ bookName, chapterCount, content }) {
    var bookContent = '\\newpage\\hypertarget{index}{\\section*{${bookName}}}'

    for (let i = 0; i < chapterCount; i++) {
        bookContent += `\\hyperlink{ch${i+1}}{${i+1}}\n`
    }

    for (const node of content) {
        switch (node.type) {
            case 'heading': {
                bookContent += `\n\n\\sectionheading{${node.text}}\n`
                break
            }
            case 'paragraph': {
                for (const child of node.children) {
                    switch(child.type) {
                        case 'verseNumber': {
                            if (child.verse === 1) {
                                bookContent += ` \\chapterlabel{${child.chapter}} `
                            } else {
                                bookContent += ` \\vnum{${child.verse}} `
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

/** @param {string} content */
function documentOutline(content) {
    return `\\documentclass[12pt]{article}
    \\usepackage[margin=1in]{geometry}
    \\usepackage{hyperref}
    \\usepackage{fancyhdr}
    \\usepackage{titlesec}
    \\usepackage{lipsum} % for placeholder text

    \\setlength{\\parindent}{0pt}

    % Smaller verse and chapter numbers
    \\newcommand{\\vnum}[1]{\\small{#1}}

    \\newcommand{\\sectionheading}[1]{\\vspace{1em}\\textbf{\\large #1}\\par\\vspace{0.5em}}

    % Chapter label (linked back to chapter index)
    \\newcommand{\\chapterlabel}[1]{%
        \\hypertarget{ch#1}{}%
        \\hyperlink{index}{\\vnum{#1:1}}%
    }

    \\begin{document}

    ${content}

    \\end{document}
    `
}

