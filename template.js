
/** @param {{ translationName: string; translationShortName: string; books: { bookName: string; bookCode: string; chapterCount: number }[], attribution: string }} */
export function render({ translationName, translationShortName, books, attribution }) {
    let bookContent = renderBookIndex({ books });

    for (const book of books) {
        bookContent += renderBook(book)
    }

    return documentOutline({ title: translationName, shortTitle: translationShortName, attribution, content: bookContent })
}

/** @param {{ bookName: string; bookCode: string; chapterCount: number }} */
export function renderBook({ bookName, bookCode, chapterCount, content }) {
    let bookContent = renderBookPreamble({ bookCode, chapterCount, bookName})

    bookContent += renderText({ nodex: content })

    return bookContent
}

/** @param {{ bookCode: string chapterCount: number }} */
function renderChapterIndex({ bookCode, chapterCount }) {
    let content = `
        \\renewcommand{\\arraystretch}{1.5}
        \\begin{tabular}{r r r r r r r r r r}
    `

    for (let i = 0; i < chapterCount; i++) {
        content += `\\textbf{\\hyperlink{${bookCode}${i+1}}{${i+1}}}\n`

        if (i === chapterCount - 1) {
            continue
        }


        if (i % 10 === 9) {
            content += ' \\\\\n'
        } else {
            content += ' & '
        }
    }

    content += '\\end{tabular}'

    return content
}

/** @param {{ bookCode: string; }} */
function renderHeaderIndexLinks({bookCode}) {
    return `
        \\fancyhead[R]{\\hyperlink{index}{Book Index}\\quad\\hyperlink{${bookCode}}{Chapter Index}}
    `
}

/** @param {{ bookCode: string chapterCount: number, bookName: string }} */
function renderBookPreamble({ bookCode, chapterCount, bookName }) {
    let content = `
        \\newpage
        ${renderHeaderIndexLinks({ bookCode })}
        \\setcounter{footnote}{0}
        \\hypertarget{${bookCode}}{\\section*{${bookName}}}
    `

    content += renderChapterIndex({ bookCode, chapterCount })

    return content
}

function renderText({ nodes }) {
    let content = ''

    for (const node of nodes) {
        switch (node.type) {
            case 'heading': {
                content += `\n\n\\sectionheading{${node.text}}\n`
                break
            }
            case 'paragraph': {
                content += '\n\n';
                for (const child of node.children) {
                    switch(child.type) {
                        case 'verseNumber': {
                            if (child.verse === 1) {
                                content += ` \\chapterlabel{${bookCode}}{${bookName}}{${child.chapter}}`
                            } else {
                                content += ` \\vnum{${child.verse}}`
                            }
                            break
                        }
                        case 'text': {
                            content += child.text
                            break
                        }
                        case 'footnote': {
                            content += `\\footnote{${child.content}} `
                        }
                    }
                }
                break
            }
        }
    }

    return content
}

/** @param {{ books: { bookName: string; bookCode: string; }[] }} */
function renderBookIndex({ books }) {
    var bookContent = `
        \\thispagestyle{empty}
        \\hypertarget{index}{}
        \\renewcommand{\\arraystretch}{1.5}
        \\begin{center}
        \\begin{tabular}{l@{\\hskip 4em} l @{\\hskip 4em}l}
    `


    const bookRows = [books.slice(0, 22), books.slice(22, 44), books.slice(44, 66)]

    for (let r = 0; r < bookRows[0].length; r++) {
        if (r > 0) {
            bookContent += ' \\\\\n'
        }

        let book = bookRows[0][r];
        bookContent += `\\textbf{\\hyperlink{${book.bookCode}}{${book.bookName}}}\n`

        book = bookRows[1][r];
        bookContent += ` & \\textbf{\\hyperlink{${book.bookCode}}{${book.bookName}}}\n`

        book = bookRows[2][r];
        bookContent += ` & \\textbf{\\hyperlink{${book.bookCode}}{${book.bookName}}}\n`
    }

    bookContent += `
        \\end{tabular}\\end{center}
    `

    return bookContent
}

function documentOutline({ title, shortTitle, attribution, content }) {
    return `\\documentclass[14pt]{extarticle}
    \\usepackage[margin=1in]{geometry}
    \\usepackage[colorlinks=true, linkcolor=blue!90]{hyperref}
    \\usepackage{fancyhdr}
    \\usepackage{xcolor}

    \\color{black}

    \\setlength{\\parindent}{0pt}
    \\setlength{\\parskip}{0.3em}
    \\setlength{\\headheight}{17pt}

    % Smaller verse and chapter numbers
    \\newcommand{\\vnum}[1]{{\\scriptsize #1}\\,}

    \\newcommand{\\sectionheading}[1]{\\vspace{0.7em}\\textbf{\\normalsize #1}\\par\\vspace{0.2em}}

    % Chapter label (linked back to chapter index)
    \\newcommand{\\chapterlabel}[3]{\\hypertarget{#1#3}{}\\markboth{#2 #3}{#2 #3}\\vnum{#3:1}}

    \\pagestyle{fancy}
    \\fancyhead[L]{\\leftmark}
    \\fancyhead[C]{\\headertitle}

    \\title{${title}}
    \\author{}
    \\date{}
    \\newcommand{\\headertitle}{${shortTitle}}


    \\begin{document}

    \\maketitle
    \\vspace{-5em}

    ${content}

    \\end{document}
    `
}

