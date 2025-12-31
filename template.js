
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
    var bookContent = `
        \\newpage
        \\fancyhead[R]{\\hyperlink{index}{Book Index}\\quad\\hyperlink{${bookCode}}{Chapter Index}}
        \\setcounter{footnote}{0}
        \\hypertarget{${bookCode}}{\\section*{${bookName}}}
        \\renewcommand{\\arraystretch}{1.5}
        \\begin{tabular}{r r r r r r r r r r}
    `

    for (let i = 0; i < chapterCount; i++) {
        bookContent += `\\textbf{\\hyperlink{${bookCode}${i+1}}{${i+1}}}\n`

        if (i === chapterCount - 1) {
            continue
        }


        if (i % 10 === 9) {
            bookContent += ' \\\\\n'
        } else {
            bookContent += ' & '
        }
    }

    bookContent += '\\end{tabular}'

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
                                bookContent += ` \\chapterlabel{${bookCode}}{${bookName}}{${child.chapter}}`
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
    return `\\documentclass[12pt]{article}
    \\usepackage[margin=1in]{geometry}
    \\usepackage[colorlinks=true, linkcolor=blue!90]{hyperref}
    \\usepackage{fancyhdr}
    \\usepackage{xcolor}

    \\color{black!90}

    \\setlength{\\parindent}{0pt}
    \\setlength{\\parskip}{0.3em}
    \\setlength{\\headheight}{16pt}

    % Smaller verse and chapter numbers
    \\newcommand{\\vnum}[1]{{\\scriptsize #1}\\,}

    \\newcommand{\\sectionheading}[1]{\\vspace{0.7em}\\textbf{\\normalsize #1}\\par\\vspace{0.2em}}

    % Chapter label (linked back to chapter index)
    \\newcommand{\\chapterlabel}[3]{\\hypertarget{#1#3}{}\\markboth{#2 #3}{#2 #3}\\vnum{#3:1}}

    \\pagestyle{fancy}
    \\fancyhead[L]{\\leftmark}
    \\fancyhead[C]{\\headertitle}

    \\title{${title}}
    \\date{}
    \\author{}
    \\newcommand{\\headertitle}{${shortTitle}}


    \\begin{document}

    \\vspace{-2em}
    \\maketitle
    \\vspace{-2em}

    ${content}

    \\end{document}
    `
}

