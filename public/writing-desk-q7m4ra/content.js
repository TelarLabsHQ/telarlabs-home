/* Telar Writing Desk: guidance content. Everything here is original wording by Telar Labs.
   A section: {id, t (title), w (word target), why, q (guiding questions), moves [{n, tip, s (sentence starters)}], check (before moving on)}
   A section with rep:true can be added more than once (body paragraphs, chapters, argument sections). */
window.WD = (function () {
  var INTRO_ARTICLE = { id: 'intro', t: 'Introduction', w: 700,
    why: 'Bring the reader to your question. Show what is already known, what is missing or unresolved, and how your article answers it.',
    q: ['What topic or problem is this about, in one sentence?', 'Why should a reader in your field care about it now?', 'What do scholars already agree on? Name two or three key works.', 'What is missing, unresolved or contested in that work?', 'What exactly does your article do about that gap?', 'What is your main argument or finding, in one sentence?', 'How is the rest of the article organized?'],
    moves: [
      { n: 'Set the scene', tip: 'Start with the topic and why it matters. Avoid starting too broadly ("Since the dawn of time…").', s: ['In recent years, ___ has become a central concern for ___.', 'Few issues in ___ have drawn as much attention as ___.', 'Scholars of ___ have long recognized the importance of ___.', '___ shapes how ___, yet it remains poorly understood.'] },
      { n: 'Review what is known', tip: 'Summarize the main lines of earlier work, grouped by idea rather than author by author.', s: ['Earlier studies have focused mainly on ___.', 'Much of the existing literature approaches ___ from the perspective of ___.', 'There is broad agreement that ___; however, ___.', 'Work by ___ and ___ has shown that ___.'] },
      { n: 'Point out the gap', tip: 'Say plainly what is missing. This is the reason your article exists.', s: ['What remains unclear, however, is ___.', 'Little attention has been paid to ___.', 'These studies leave open the question of ___.', 'Despite this growing body of work, ___ has rarely been examined.'] },
      { n: 'State what you do', tip: 'Name your aim, your material or method, and your main claim.', s: ['This article examines ___ in order to ___.', 'Drawing on ___, I argue that ___.', 'The aim of this study is to ___.', 'This article addresses this gap by ___.'] },
      { n: 'Map the article', tip: 'One or two sentences on what each section does.', s: ['The article proceeds in four parts. First, ___. Second, ___.', 'After outlining ___, the article turns to ___.', 'The final section considers what these findings mean for ___.'] }],
    check: ['The first paragraph names the topic and why it matters.', 'The gap is stated in one clear sentence.', 'Your aim or main argument appears by the end of the introduction.', 'A reader could say what the rest of the article will do.'] };

  var CONCLUSION = { id: 'conclusion', t: 'Conclusion', w: 450,
    why: 'Answer your question clearly, show what your work adds, and leave the reader with where the conversation can go next. No new evidence here.',
    q: ['What was the question, and what is your answer now?', 'What are the two or three most important things you showed?', 'What does this change in how people understand the topic?', 'What are the limits of what you could show?', 'What should future research, practice or policy do next?'],
    moves: [
      { n: 'Restate the answer', tip: 'Restate your main claim in fresh words, not copied from the introduction.', s: ['This article set out to ___. It has shown that ___.', 'The evidence presented here suggests that ___.', 'Taken together, these findings indicate that ___.'] },
      { n: 'Show the contribution', tip: 'Say what is new because of your work.', s: ['These findings add to our understanding of ___ by ___.', 'This study offers a new way of thinking about ___.', 'By ___, this article moves the discussion of ___ beyond ___.'] },
      { n: 'Admit the limits', tip: 'Being honest about limits makes the claims more believable.', s: ['This study has some limitations. ___.', 'Because the material is limited to ___, the conclusions apply mainly to ___.', 'Further evidence from ___ would help to test ___.'] },
      { n: 'Look ahead', tip: 'End with a forward-looking point: future research, practice or a larger question.', s: ['Future research could usefully explore ___.', 'These results have implications for ___.', 'More broadly, ___ invites us to reconsider ___.'] }],
    check: ['The main question is answered directly.', 'No new evidence or sources appear for the first time.', 'The contribution is stated plainly.', 'The last sentence leaves a clear final thought.'] };

  var ABSTRACT = { id: 'abstract', t: 'Title and abstract', w: 220, last: true,
    why: 'Write this last. The abstract is a short, complete summary: the problem, what you did, what you found, and why it matters.',
    q: ['What is the problem or question, in one sentence?', 'What material, data or approach did you use?', 'What is the main finding or argument?', 'Why does it matter, and for whom?', 'Which five or six keywords would someone search to find this?', 'What working title says the topic and the claim?'],
    moves: [
      { n: 'Problem', tip: 'One or two sentences.', s: ['___ is widely discussed, but ___ remains unclear.', 'This article addresses the question of ___.'] },
      { n: 'Approach', tip: 'What you studied and how.', s: ['Drawing on ___, the study ___.', 'Using ___, this article examines ___.'] },
      { n: 'Findings', tip: 'The key result or argument, stated specifically.', s: ['The analysis shows that ___.', 'I argue that ___.'] },
      { n: 'Significance', tip: 'Why it matters.', s: ['These findings have implications for ___.', 'The article contributes to debates on ___.'] }],
    check: ['Under the word limit of your target journal.', 'No citations or abbreviations that are not explained.', 'The main finding is specific, not "will be discussed".', 'The title contains the main keywords.'] };

  var T = {
    essay: { name: 'Essay', icon: '📝', desc: 'An academic or argumentative essay: a clear thesis supported by reasons and evidence.', words: 2000,
      sections: [
        { id: 'thesis', t: 'Your thesis', w: 60, plan: true,
          why: 'Before drafting, decide what you are arguing. A thesis is a claim someone could disagree with, not a topic.',
          q: ['What is the question your essay answers?', 'What is your answer, in one sentence?', 'Why might a reasonable person disagree?', 'What are your two or three main reasons?'],
          moves: [{ n: 'Turn a topic into a claim', tip: 'Topic: "social media and politics". Claim: "Social media has made local elections more personal and less about policy."', s: ['Although ___, I argue that ___ because ___.', 'This essay argues that ___.', '___ is best understood as ___, rather than ___.'] }],
          check: ['Your thesis is one or two sentences.', 'Someone could reasonably disagree with it.', 'It answers the question you were given.'] },
        { id: 'intro', t: 'Introduction', w: 250,
          why: 'Lead the reader into your topic, show why it matters, and end with your thesis.',
          q: ['What is an interesting way into the topic: a fact, a case, a question?', 'What background does the reader need?', 'Why does this question matter?', 'What is your thesis?'],
          moves: [
            { n: 'Hook', tip: 'A specific fact, example or question works better than a sweeping statement.', s: ['In ___, ___ happened, raising the question of ___.', 'Consider ___.', 'Many people assume that ___. The evidence suggests otherwise.'] },
            { n: 'Background', tip: 'Give only what the reader needs to follow your argument.', s: ['To understand ___, it helps to know that ___.', 'The debate over ___ centers on ___.'] },
            { n: 'Thesis and roadmap', tip: 'End the introduction with your claim and, if helpful, your main points in order.', s: ['This essay argues that ___.', 'I will show that ___ by examining ___, ___ and ___.'] }],
          check: ['The thesis is the last or second-to-last sentence.', 'Background is brief and relevant.'] },
        { id: 'body', t: 'Body paragraph', w: 300, rep: true,
          why: 'Each body paragraph makes one point that supports your thesis: claim, evidence, explanation, link.',
          q: ['What one point does this paragraph make?', 'What evidence supports it (quote, data, example)?', 'How does that evidence prove your point? Explain in your own words.', 'How does this point connect back to your thesis?'],
          moves: [
            { n: 'Topic sentence', tip: 'State the point of the paragraph first.', s: ['One reason ___ is that ___.', 'A further problem with ___ is ___.', '___ also shows that ___.'] },
            { n: 'Evidence', tip: 'Introduce the evidence and cite it.', s: ['For example, ___.', 'According to ___, ___.', 'Data from ___ show that ___.'] },
            { n: 'Explanation', tip: 'This is the most important part: why does the evidence matter?', s: ['This suggests that ___.', 'In other words, ___.', 'This matters because ___.'] },
            { n: 'Link', tip: 'Connect back to the thesis or forward to the next point.', s: ['Thus, ___ supports the view that ___.', 'This point leads to a second consideration: ___.'] }],
          check: ['The paragraph has one main point.', 'Evidence is explained, not just dropped in.', 'Sources are cited.'] },
        { id: 'counter', t: 'Counterargument', w: 250,
          why: 'Show you have considered the strongest objection, then explain why your thesis still holds.',
          q: ['What is the strongest argument against your thesis?', 'What is true about it?', 'Why does your thesis still hold?'],
          moves: [
            { n: 'Present the objection fairly', tip: 'Describe the opposing view as its supporters would.', s: ['Some argue that ___.', 'A common objection is that ___.', 'Critics of this view point out that ___.'] },
            { n: 'Respond', tip: 'Concede what is fair, then show why your view is stronger.', s: ['While this is partly true, ___.', 'This objection overlooks ___.', 'Even if ___, it does not follow that ___.'] }],
          check: ['The objection is presented fairly.', 'Your response is specific.'] },
        CONCLUSION_ESSAY()] },

    research: { name: 'Journal article (research)', icon: '🔬', desc: 'An empirical article in the IMRaD pattern: introduction, methods, results, discussion.', words: 7000,
      sections: [INTRO_ARTICLE,
        { id: 'lit', t: 'Literature review', w: 1200,
          why: 'Organize earlier work by theme or debate, and show where your study fits. It is an argument, not a list of summaries.',
          q: ['What are the two to four main themes or debates in the literature?', 'Which works are central to each?', 'Where do scholars agree and disagree?', 'Which concepts or theories will you use, and how do you define them?', 'Where exactly does your study fit?'],
          moves: [
            { n: 'Group the literature', tip: 'Write one paragraph per theme, with the theme as the topic sentence.', s: ['Research on ___ falls broadly into ___ groups.', 'A first strand of research examines ___.', 'A second body of work, by contrast, emphasizes ___.'] },
            { n: 'Compare and evaluate', tip: 'Show agreement, tension and weaknesses.', s: ['While ___ argues that ___, ___ suggests that ___.', 'These studies share an assumption that ___.', 'A limitation of this approach is ___.'] },
            { n: 'Define key concepts', tip: 'Define the terms you will use, and say whose definition you follow.', s: ['In this study, ___ refers to ___.', 'Following ___, I use the term ___ to mean ___.'] },
            { n: 'Position your study', tip: 'End by showing the gap your study fills.', s: ['Building on ___, this study ___.', 'This study extends this work by ___.'] }],
          check: ['Organized by themes, not by author.', 'You evaluate, not only summarize.', 'Key terms are defined.', 'The section ends by showing where your study fits.'] },
        { id: 'methods', t: 'Methods', w: 1000,
          why: 'Explain what you did clearly enough that another researcher could understand, judge and repeat it.',
          q: ['What design or approach did you use, and why does it suit your question?', 'Who or what did you study: participants, cases, documents, sample size?', 'How did you collect the data, and when?', 'How did you analyze it?', 'What ethical steps did you take (approval, consent, privacy)?', 'What are the limitations of your method?'],
          moves: [
            { n: 'Design', tip: 'Name the design and justify it in a sentence.', s: ['This study used a ___ design in order to ___.', 'A ___ approach was chosen because ___.'] },
            { n: 'Participants or materials', tip: 'Who, how many, how chosen.', s: ['The sample consisted of ___ participants, selected through ___.', 'The study draws on ___ documents from ___.'] },
            { n: 'Procedure', tip: 'Describe the steps in the order they happened. Past tense is usual.', s: ['Data were collected between ___ and ___ through ___.', 'Each participant was asked to ___.'] },
            { n: 'Analysis', tip: 'Name the method of analysis and any software.', s: ['The data were analyzed using ___.', 'Responses were coded thematically following ___.'] },
            { n: 'Ethics', tip: 'Mention approval and consent where relevant.', s: ['The study was approved by ___.', 'All participants gave informed consent.'] }],
          check: ['Another researcher could follow your steps.', 'Your choices are justified.', 'Ethics are addressed.', 'Tense is consistent (usually past).'] },
        { id: 'results', t: 'Results', w: 1300,
          why: 'Report what you found, in a logical order, without interpreting it yet. Let tables and figures carry the detail.',
          q: ['What are the main findings, in order of importance?', 'Which tables or figures do you need, and what does each show?', 'Were there unexpected results?', 'What numbers or quotes best show each finding?'],
          moves: [
            { n: 'Present a finding', tip: 'Lead with the finding, then the evidence.', s: ['The analysis revealed that ___.', 'As shown in Table ___, ___.', 'The most frequently mentioned ___ was ___.'] },
            { n: 'Compare', tip: 'Point out differences and patterns.', s: ['In contrast, ___.', 'This pattern was stronger among ___.'] },
            { n: 'Unexpected results', tip: 'Report them honestly.', s: ['Contrary to expectations, ___.', 'An unexpected finding was ___.'] }],
          check: ['Findings are reported, not yet interpreted.', 'Every table and figure is mentioned in the text.', 'The order follows your research questions.'] },
        { id: 'discussion', t: 'Discussion', w: 1500,
          why: 'Interpret the results: what they mean, how they compare with earlier work, and why they matter.',
          q: ['What is the single most important finding, and what does it mean?', 'How do your results compare with earlier studies?', 'How do you explain results that differ?', 'What do the findings mean for theory, practice or policy?', 'What are the limitations?'],
          moves: [
            { n: 'Interpret', tip: 'Start with your main finding and what it means.', s: ['The main finding of this study is that ___. This suggests that ___.', 'One explanation for this result is ___.'] },
            { n: 'Compare with earlier work', tip: 'Connect back to your literature review.', s: ['This finding is consistent with ___.', 'Unlike ___, this study found that ___.', 'This supports the argument of ___ that ___.'] },
            { n: 'Implications', tip: 'Why should anyone care?', s: ['These results have implications for ___.', 'In practice, this means that ___.'] },
            { n: 'Limitations', tip: 'Be honest and specific.', s: ['These findings should be read with some caution because ___.', 'The sample was limited to ___.'] }],
          check: ['Each main result is interpreted.', 'Results are connected to the literature review.', 'Limitations are specific.'] },
        CONCLUSION, ABSTRACT] },

    humanities: { name: 'Journal article (humanities / argument)', icon: '📜', desc: 'An argument-driven article in history, literature, philosophy, cultural studies or similar fields.', words: 8000,
      sections: [INTRO_ARTICLE,
        { id: 'context', t: 'Context and scholarship', w: 1200,
          why: 'Give the historical, textual or theoretical context the reader needs, and place your argument in the scholarly conversation.',
          q: ['What background does the reader need about the period, text, place or debate?', 'Which scholars have written about this, and what do they say?', 'Which concepts or frameworks will you use?', 'What are your sources: archives, texts, interviews, images?', 'How does your reading differ from earlier ones?'],
          moves: [
            { n: 'Context', tip: 'Keep it to what your argument needs.', s: ['To understand ___, it is necessary to consider ___.', 'By the ___, ___ had become ___.'] },
            { n: 'The conversation', tip: 'Group earlier interpretations and show where they fall short.', s: ['Historians have tended to read ___ as ___.', 'Scholarship on ___ has largely followed ___.', 'This reading, however, overlooks ___.'] },
            { n: 'Sources and approach', tip: 'Say what you read and how.', s: ['This article draws on ___, held at ___.', 'Reading ___ alongside ___ reveals ___.'] }],
          check: ['Only the context your argument needs.', 'Earlier interpretations are summarized fairly.', 'Your sources and approach are clear.'] },
        { id: 'arg', t: 'Argument section', w: 1800, rep: true,
          why: 'Each main section develops one step of your argument with close reading or evidence from your sources.',
          q: ['What does this section claim, in one sentence?', 'What evidence or passages support it?', 'What do you notice in that evidence that others have missed?', 'How does this step move your overall argument forward?', 'What might a skeptical reader object to?'],
          moves: [
            { n: 'Claim', tip: 'Open with the claim of the section, not with a quotation.', s: ['A closer look at ___ reveals ___.', 'The first step in this argument concerns ___.'] },
            { n: 'Evidence and close reading', tip: 'Quote briefly, then analyze closely. Analysis should be longer than the quotation.', s: ['Consider the following passage: ___.', 'Here, ___ uses ___ to ___.', 'The choice of the word ___ suggests ___.'] },
            { n: 'Interpretation', tip: 'Say what the evidence means for your argument.', s: ['What emerges from this is ___.', 'This complicates the view that ___.'] },
            { n: 'Transition', tip: 'Point toward the next section.', s: ['If ___, then the question becomes ___.', 'This leads to a second aspect of ___.'] }],
          check: ['The section makes one clear claim.', 'Quotations are introduced and analyzed.', 'It connects to the main argument.'] },
        CONCLUSION, ABSTRACT] },

    review: { name: 'Book review', icon: '📚', desc: 'An academic review: what the book argues, how well it succeeds, and who should read it.', words: 1200,
      sections: [
        { id: 'biblio', t: 'Book details', w: 40, plan: true,
          why: 'Put the full details at the top, following your journal’s format.',
          q: ['Author or editor, full title, place, publisher, year?', 'Number of pages, price, ISBN (if the journal asks)?', 'Which journal is the review for, and what is its word limit?'],
          moves: [{ n: 'Header', tip: 'Check a recent review in the same journal and copy its format.', s: ['___ (author). ___ (title). ___ (place): ___ (publisher), ___ (year). ___ pp.'] }],
          check: ['All details are correct.', 'Format matches the journal.'] },
        { id: 'opening', t: 'Opening and overview', w: 200,
          why: 'Introduce the book, its author and the question it tackles, and give a hint of your overall judgment.',
          q: ['What question or problem does the book address?', 'Who is the author, and what is their background?', 'What is the book’s main argument, in one sentence?', 'What is your overall judgment, in a phrase?'],
          moves: [
            { n: 'Situate the book', tip: 'Why this book, now?', s: ['In ___, ___ takes up the question of ___.', '___ has long been a neglected subject in ___; this book ___.'] },
            { n: 'Main argument', tip: 'State the book’s thesis.', s: ['The central argument of the book is that ___.', '___ contends that ___.'] }],
          check: ['The book’s main argument is stated.', 'The reader knows your general view.'] },
        { id: 'summary', t: 'Summary of the book', w: 350,
          why: 'Summarize the structure and key points fairly. Highlight what matters most, rather than every chapter equally.',
          q: ['How is the book organized?', 'What are the key points of the main chapters?', 'What sources, methods or evidence does the author use?'],
          moves: [
            { n: 'Structure', tip: 'Describe the organization briefly.', s: ['The book is divided into ___ parts.', 'The opening chapters ___, while the later chapters ___.'] },
            { n: 'Key chapters', tip: 'Focus on the most important chapters.', s: ['In chapter ___, ___ shows that ___.', 'Particularly valuable is ___, which ___.'] },
            { n: 'Sources and method', tip: 'What is the evidence?', s: ['Drawing on ___, the author ___.', 'The book rests on ___.'] }],
          check: ['The summary is fair to the author.', 'It is shorter than the evaluation.'] },
        { id: 'strengths', t: 'Strengths', w: 250,
          why: 'Explain what the book does well, with specific examples.',
          q: ['What does the book do better than earlier work?', 'Which chapter, argument or evidence is most convincing?', 'Is it well written and well organized?'],
          moves: [{ n: 'Praise specifically', tip: 'Point to pages, chapters or examples.', s: ['The book’s greatest strength is ___.', '___ is especially convincing in showing ___.', 'One of the book’s achievements is ___.'] }],
          check: ['Each strength has an example.'] },
        { id: 'limits', t: 'Limitations', w: 250,
          why: 'Raise fair criticisms: gaps, weak evidence, unclear arguments. Judge the book it is, not the one you would have written.',
          q: ['Where is the argument or evidence weaker?', 'What important work, perspective or material is missing?', 'Are there errors or unclear parts?'],
          moves: [{ n: 'Criticize fairly', tip: 'Be specific and respectful, and acknowledge the author’s aims.', s: ['Some readers may wish that ___.', 'The argument would be stronger if ___.', 'Less convincing is ___, where ___.', 'A minor point: ___.'] }],
          check: ['Criticism is specific and fair.', 'Tone is respectful.'] },
        { id: 'verdict', t: 'Place in the field and recommendation', w: 150,
          why: 'Close with the book’s contribution and who should read it.',
          q: ['What does this book add to the field?', 'Who will find it most useful: specialists, students, general readers?', 'Would you recommend it, and for what purpose?'],
          moves: [{ n: 'Verdict', tip: 'End with a clear recommendation.', s: ['Despite these reservations, ___ is a valuable contribution to ___.', 'This book will be essential reading for ___.', 'Scholars of ___ will find much to engage with here.'] }],
          check: ['A clear final judgment.', 'Says who should read it.'] }] },

    chapter: { name: 'Book chapter (edited volume)', icon: '📖', desc: 'A chapter for an edited book: your own argument, connected to the theme of the volume.', words: 7000,
      sections: [
        { id: 'plan', t: 'Chapter plan', w: 150, plan: true,
          why: 'Before drafting, connect your chapter to the volume. Editors look for a clear fit and a distinct contribution.',
          q: ['What is the volume about, and who are the editors?', 'What question does your chapter answer?', 'How does it connect to the volume’s theme?', 'What makes your chapter different from the others in the volume?', 'What is the word limit and deadline?'],
          moves: [{ n: 'Chapter in one paragraph', tip: 'Write the paragraph you would send to the editors.', s: ['This chapter examines ___ in relation to the volume’s concern with ___.', 'Focusing on ___, it argues that ___.'] }],
          check: ['The fit with the volume is clear.', 'The chapter has its own argument.'] },
        INTRO_CHAPTER(),
        { id: 'bg', t: 'Background and scholarship', w: 1200,
          why: 'Give the context and the scholarly conversation your chapter enters.',
          q: ['What background does a non-specialist reader need?', 'What are the key works on this topic?', 'Which concepts will you use?'],
          moves: [{ n: 'Context and debate', tip: 'Remember other chapters may cover some of this. Avoid repeating them.', s: ['Scholarship on ___ has generally ___.', 'As other contributors to this volume note, ___.'] }],
          check: ['Context is brief and relevant.'] },
        { id: 'main', t: 'Main section', w: 1800, rep: true,
          why: 'Develop one step of the argument with evidence.',
          q: ['What does this section claim?', 'What evidence supports it?', 'How does it move the chapter forward?'],
          moves: [{ n: 'Claim, evidence, meaning', tip: 'Lead with the claim, then evidence and analysis.', s: ['This section turns to ___.', 'The case of ___ shows that ___.', 'What this reveals is ___.'] }],
          check: ['One clear claim.', 'Evidence analyzed.'] },
        { id: 'conclusion', t: 'Conclusion', w: 600,
          why: 'Answer the chapter’s question and connect back to the volume’s theme.',
          q: ['What is your answer to the chapter’s question?', 'What does it add to the volume’s theme?', 'What questions remain?'],
          moves: [{ n: 'Close and connect', tip: 'Link back to the volume.', s: ['This chapter has shown that ___.', 'In relation to the broader concerns of this volume, ___.', 'Further work might ___.'] }],
          check: ['Answers the question.', 'Connects to the volume.'] }] },

    book: { name: 'Book (monograph)', icon: '📕', desc: 'A full-length book: a plan, an introduction, chapters that build an argument, and a conclusion.', words: 80000,
      sections: [
        { id: 'proposal', t: 'Book plan', w: 1200, plan: true,
          why: 'A clear plan keeps a long project on track. These are the parts most publishers ask for in a proposal.',
          q: ['What is the book about, in two sentences?', 'What is the main argument?', 'Who is it for: specialists, students, general readers?', 'What similar books exist, and how is yours different?', 'What will each chapter do, in one or two sentences each?', 'How long will it be, and when will it be finished?'],
          moves: [
            { n: 'Overview', tip: 'The pitch: topic, argument and why it matters.', s: ['This book examines ___. It argues that ___.', 'Drawing on ___, it offers ___.'] },
            { n: 'Audience and competing books', tip: 'Name three to five similar books and say how yours differs.', s: ['The book is aimed at ___.', 'Unlike ___, which focuses on ___, this book ___.'] },
            { n: 'Chapter outline', tip: 'One short paragraph per chapter.', s: ['Chapter ___ examines ___ and argues that ___.'] }],
          check: ['The argument fits in two sentences.', 'Each chapter has a clear job.', 'You know who the book is for.'] },
        { id: 'intro', t: 'Introduction chapter', w: 8000,
          why: 'Set out the question, why it matters, your argument, your sources and approach, and a map of the chapters.',
          q: ['What is a strong way into the book: a scene, case or question?', 'What is the central question?', 'What have others said about it?', 'What is your argument?', 'What sources and approach do you use?', 'What does each chapter do?'],
          moves: [
            { n: 'Opening', tip: 'Books often open with a vivid case or scene.', s: ['In ___, ___.', 'This book begins with ___ because ___.'] },
            { n: 'Argument', tip: 'Make the main claim clear early.', s: ['This book argues that ___.', 'At the heart of this book is the claim that ___.'] },
            { n: 'Chapter map', tip: 'A paragraph per chapter.', s: ['Chapter ___ examines ___.', 'The final chapter ___.'] }],
          check: ['The argument is clear by the end of the introduction.', 'The chapter map matches the actual chapters.'] },
        { id: 'chapter', t: 'Chapter', w: 9000, rep: true,
          why: 'Each chapter is one stage of the book’s argument, with its own question, evidence and conclusion.',
          q: ['What is this chapter’s question?', 'What does it argue?', 'How does it build on the previous chapter?', 'What are its main sections?', 'What does it set up for the next chapter?'],
          moves: [
            { n: 'Chapter opening', tip: 'Connect to the previous chapter and state this chapter’s question.', s: ['If the previous chapter showed ___, this chapter asks ___.', 'This chapter turns to ___.'] },
            { n: 'Chapter close', tip: 'Summarize and point forward.', s: ['This chapter has shown that ___.', 'The next chapter takes up ___.'] }],
          check: ['The chapter has its own question and answer.', 'It links to the chapters around it.'] },
        { id: 'conclusion', t: 'Conclusion chapter', w: 5000,
          why: 'Draw the threads together, state the book’s contribution, and look ahead.',
          q: ['What has the book shown, chapter by chapter?', 'What is its overall contribution?', 'What are the wider implications?', 'What remains for others to explore?'],
          moves: [{ n: 'Bring it together', tip: 'Synthesize rather than repeat each chapter.', s: ['Taken together, the chapters of this book show that ___.', 'This book has argued that ___.', 'The implications reach beyond ___.'] }],
          check: ['A synthesis, not a list of chapter summaries.', 'The contribution is stated clearly.'] }] }
  };

  function CONCLUSION_ESSAY() {
    return { id: 'conclusion', t: 'Conclusion', w: 250,
      why: 'Remind the reader of your thesis, show how your points support it, and end with why it matters.',
      q: ['How would you restate your thesis in new words?', 'What did your main points show together?', 'Why does this matter beyond the essay?'],
      moves: [
        { n: 'Restate', tip: 'Do not copy the introduction word for word.', s: ['This essay has argued that ___.', 'As the discussion of ___ and ___ has shown, ___.'] },
        { n: 'Wider significance', tip: 'End with the bigger picture.', s: ['Ultimately, ___ matters because ___.', 'This suggests that ___ deserves more attention from ___.'] }],
      check: ['The thesis is restated.', 'No new evidence.', 'A clear final sentence.'] };
  }
  function INTRO_CHAPTER() {
    return { id: 'intro', t: 'Introduction', w: 900,
      why: 'Introduce the chapter’s question, connect it to the volume, state your argument, and map the chapter.',
      q: ['What is the chapter’s question?', 'How does it connect to the volume’s theme?', 'What is your argument?', 'What are your sources?', 'How is the chapter organized?'],
      moves: INTRO_ARTICLE.moves,
      check: ['The question and argument are clear.', 'The connection to the volume is explicit.'] };
  }

  /* phrase bank by function (original wording) */
  var PHRASES = {
    'Introducing a topic': ['___ has attracted growing attention in ___.', 'This paper is concerned with ___.', 'The question of ___ lies at the heart of ___.'],
    'Referring to sources': ['As ___ (year) observes, ___.', '___ draws attention to ___.', 'According to ___, ___.', 'In a study of ___, ___ found that ___.'],
    'Agreeing': ['This view is supported by ___.', '___ rightly points out that ___.', 'There is good reason to accept ___.'],
    'Disagreeing politely': ['This argument is less convincing when ___.', 'It is not clear, however, that ___.', 'An alternative reading is that ___.', 'This interpretation risks overlooking ___.'],
    'Giving examples': ['A clear example of this is ___.', 'This can be seen in ___.', 'To illustrate, ___.', 'The case of ___ is instructive.'],
    'Defining terms': ['In this paper, ___ is understood as ___.', 'The term ___ is used here to refer to ___.', 'Broadly speaking, ___ means ___.'],
    'Comparing and contrasting': ['Similarly, ___.', 'In contrast to ___, ___.', 'Whereas ___, ___.', 'Both ___ and ___ share ___.'],
    'Explaining cause and effect': ['This may be explained by ___.', 'As a result, ___.', 'One consequence of ___ is ___.', 'This is largely due to ___.'],
    'Being cautious (hedging)': ['This suggests that ___.', 'It is possible that ___.', 'The evidence appears to indicate ___.', 'To some extent, ___.', 'This may reflect ___.'],
    'Emphasizing a point': ['It is worth stressing that ___.', 'Crucially, ___.', 'Above all, ___.', 'What is striking is ___.'],
    'Signalling limitations': ['A limitation of this study is ___.', 'These findings are based on ___ and may not apply to ___.', 'Further research is needed to ___.'],
    'Moving to a new point': ['Turning now to ___, ___.', 'A further aspect of ___ is ___.', 'Having considered ___, we can now examine ___.'],
    'Summarizing': ['In short, ___.', 'To summarize, ___.', 'Overall, the evidence points to ___.'],
    'Concluding': ['This paper has shown that ___.', 'In conclusion, ___.', 'These findings suggest a need to ___.']
  };

  /* word helper: plain or overused word → stronger academic choices */
  var WORDS = {
    show: ['demonstrate', 'indicate', 'reveal', 'illustrate', 'suggest (weaker)', 'establish (stronger)'],
    shows: ['demonstrates', 'indicates', 'reveals', 'illustrates', 'suggests', 'establishes'],
    say: ['state', 'argue', 'claim', 'note', 'observe', 'maintain'],
    says: ['states', 'argues', 'claims', 'notes', 'observes', 'maintains'],
    think: ['argue', 'believe', 'contend', 'propose', 'hold', 'suggest'],
    'talk about': ['discuss', 'examine', 'address', 'explore', 'consider'],
    'look at': ['examine', 'analyze', 'investigate', 'consider', 'study'],
    'deal with': ['address', 'tackle', 'handle', 'concern', 'treat'],
    'find out': ['discover', 'determine', 'establish', 'identify', 'ascertain'],
    'point out': ['note', 'observe', 'highlight', 'emphasize', 'remark'],
    'go up': ['increase', 'rise', 'grow', 'climb'],
    'go down': ['decrease', 'decline', 'fall', 'drop'],
    get: ['obtain', 'acquire', 'gain', 'receive', 'achieve'],
    use: ['employ', 'apply', 'draw on', 'adopt', 'make use of'],
    help: ['assist', 'support', 'facilitate', 'contribute to', 'enable'],
    try: ['attempt', 'seek', 'endeavor', 'aim'],
    need: ['require', 'call for', 'necessitate'],
    start: ['begin', 'initiate', 'commence', 'launch'],
    big: ['substantial', 'considerable', 'significant', 'major', 'extensive'],
    small: ['minor', 'limited', 'modest', 'slight'],
    good: ['effective', 'valuable', 'beneficial', 'strong', 'sound', 'favorable'],
    bad: ['harmful', 'poor', 'weak', 'detrimental', 'problematic', 'inadequate'],
    important: ['significant', 'central', 'key', 'crucial', 'essential', 'notable'],
    interesting: ['notable', 'striking', 'remarkable', 'revealing', 'thought-provoking'],
    very: ['(often cut it)', 'highly', 'particularly', 'especially', 'considerably'],
    really: ['(often cut it)', 'genuinely', 'truly', 'in fact'],
    'a lot of': ['many', 'much', 'a great deal of', 'numerous', 'considerable'],
    lots: ['many', 'numerous', 'a large number of'],
    thing: ['factor', 'aspect', 'element', 'issue', 'feature', 'matter'],
    things: ['factors', 'aspects', 'elements', 'issues', 'features'],
    stuff: ['material', 'content', 'matters', 'items'],
    clear: ['evident', 'apparent', 'plain', 'unambiguous'],
    obvious: ['evident', 'apparent', 'noticeable (avoid over-claiming)'],
    also: ['moreover', 'furthermore', 'in addition', 'likewise'],
    but: ['however', 'yet', 'nevertheless', 'by contrast'],
    so: ['therefore', 'thus', 'consequently', 'as a result', 'hence'],
    because: ['since', 'as', 'owing to', 'given that'],
    about: ['approximately', 'roughly', 'concerning', 'regarding'],
    enough: ['sufficient', 'adequate'],
    whole: ['entire', 'complete', 'overall'],
    main: ['principal', 'primary', 'chief', 'central'],
    many: ['numerous', 'a range of', 'a variety of', 'several'],
    change: ['alter', 'modify', 'transform', 'shift', 'revise'],
    keep: ['maintain', 'retain', 'preserve', 'sustain'],
    make: ['create', 'produce', 'generate', 'construct', 'form'],
    give: ['provide', 'offer', 'present', 'supply'],
    'set up': ['establish', 'found', 'create', 'organize'],
    'come up with': ['develop', 'devise', 'formulate', 'propose'],
    problem: ['issue', 'challenge', 'difficulty', 'concern', 'limitation'],
    idea: ['concept', 'notion', 'proposition', 'view', 'argument'],
    way: ['method', 'approach', 'means', 'manner', 'strategy'],
    part: ['component', 'element', 'aspect', 'section', 'portion'],
    kind: ['type', 'form', 'category', 'variety'],
    seem: ['appear', 'suggest', 'tend to'],
    maybe: ['perhaps', 'possibly', 'potentially', 'arguably']
  };
  var VERBS = {
    'Neutral (reporting)': ['states', 'notes', 'describes', 'reports', 'explains', 'outlines', 'observes', 'presents'],
    'Arguing': ['argues', 'contends', 'maintains', 'asserts', 'claims', 'insists', 'holds'],
    'Tentative': ['suggests', 'proposes', 'implies', 'speculates', 'hypothesizes', 'hints'],
    'Agreeing / confirming': ['confirms', 'supports', 'corroborates', 'agrees', 'endorses', 'demonstrates'],
    'Critical': ['questions', 'challenges', 'disputes', 'rejects', 'criticizes', 'refutes'],
    'Emphasizing': ['emphasizes', 'stresses', 'highlights', 'underlines', 'draws attention to']
  };
  var LINKS = {
    'Adding': ['moreover', 'furthermore', 'in addition', 'similarly', 'likewise', 'equally'],
    'Contrasting': ['however', 'nevertheless', 'by contrast', 'on the other hand', 'conversely', 'whereas', 'although'],
    'Cause and result': ['therefore', 'consequently', 'as a result', 'thus', 'hence', 'accordingly'],
    'Example': ['for example', 'for instance', 'in particular', 'notably', 'such as'],
    'Sequence': ['first', 'second', 'subsequently', 'finally', 'in turn', 'meanwhile'],
    'Conceding': ['admittedly', 'granted', 'although', 'even so', 'while it is true that'],
    'Summing up': ['in short', 'overall', 'in sum', 'to conclude', 'taken together']
  };

  /* wordy phrases → shorter */
  var WORDY = [['in order to', 'to'], ['due to the fact that', 'because'], ['owing to the fact that', 'because'], ['in spite of the fact that', 'although'], ['despite the fact that', 'although'],
    ['at this point in time', 'now'], ['at the present time', 'now'], ['in the event that', 'if'], ['for the purpose of', 'to / for'], ['with regard to', 'about / on'], ['with respect to', 'about / on'],
    ['in relation to', 'about / on'], ['a number of', 'several / some'], ['the majority of', 'most'], ['has the ability to', 'can'], ['is able to', 'can'], ['it is important to note that', '(cut, or say why it matters)'],
    ['it should be noted that', '(cut)'], ['it is clear that', '(cut, or show the evidence)'], ['in the process of', '(cut)'], ['on a daily basis', 'daily'], ['each and every', 'each / every'],
    ['first and foremost', 'first'], ['the reason why is that', 'because'], ['in terms of', '(often vague: be specific)'], ['make a decision', 'decide'], ['give consideration to', 'consider'],
    ['conduct an investigation', 'investigate'], ['come to the conclusion', 'conclude'], ['there is a need for', '… needs / requires'], ['in close proximity', 'near'], ['past history', 'history'], ['future plans', 'plans'],
    ['end result', 'result'], ['basic fundamentals', 'fundamentals'], ['completely unique', 'unique']];
  var VAGUE = { very: 1, really: 1, quite: 1, thing: 1, things: 1, stuff: 1, 'a lot': 1, lots: 1, big: 1, good: 1, bad: 1, nice: 1, interesting: 1, important: 1, basically: 1, actually: 1, literally: 1, totally: 1 };
  var BOOST = ['prove', 'proves', 'proved', 'always', 'never', 'clearly', 'obviously', 'undoubtedly', 'certainly', 'definitely', 'everyone', 'nobody', 'all people'];

  /* writer's block */
  var UNSTICK = ['What surprised you most when you read or researched this?', 'If you had only two minutes to explain your point to a friend outside your field, what would you say?', 'What is the opposite of your argument, and why is it wrong?',
    'What example best shows what you mean? Describe it in detail.', 'What question would a skeptical reviewer ask here? Answer it.', 'Why did you choose this topic in the first place?', 'What would change if your argument is right?',
    'Which source do you disagree with most, and why?', 'Write the sentence you are afraid to write. You can soften it later.', 'What do you know now that you did not know a month ago?', 'What is the simplest true thing you can say about this?',
    'If this section were a single sentence, what would it be?', 'What is confusing about this topic? Write the confusion down.', 'What does a reader need to know before they can follow your next point?', 'Describe your evidence as if to someone who cannot see it.'];
  var BLOCK = [
    { id: 'free', n: 'Freewrite', icon: '⏱', d: 'Write without stopping for 5 or 10 minutes. No deleting, no fixing, no judging. It warms you up and often finds your point.' },
    { id: 'friend', n: 'Explain it to a friend', icon: '💬', d: 'Answer in plain words, as if talking: What are you trying to say? Why does it matter? Then turn the answer into a first sentence.' },
    { id: 'easy', n: 'Start somewhere easier', icon: '🧭', d: 'You do not have to write in order. Many researchers start with methods, a description of the evidence, or the section they know best.' },
    { id: 'worst', n: 'Write the worst version', icon: '🗑', d: 'Give yourself permission to write a bad first draft for 15 minutes. You cannot revise a blank page, but you can improve a bad one.' },
    { id: 'shrink', n: 'Shrink the task', icon: '✂️', d: 'Pick one tiny task: one paragraph, one question, one source. Set 15 minutes. Small wins build momentum.' },
    { id: 'questions', n: 'Questions to unstick you', icon: '❓', d: 'A random question that gets you thinking about your topic from a new angle.' },
    { id: 'reverse', n: 'Reverse outline', icon: '🔁', d: 'See the first sentence of every paragraph in your draft. It shows your structure, gaps and repeats at a glance.' },
    { id: 'sprint', n: 'Writing sprint', icon: '🏃', d: '25 focused minutes, then a short break. The desk counts the words you add during the sprint.' }];
  var CHEERS = ['Nice work. Every sentence counts.', 'That is real progress. Rest your eyes for a minute.', 'Words on the page. Well done.', 'Steady wins. See you at the next sprint.', 'You showed up and wrote. That is the hardest part.'];

  return { T: T, PHRASES: PHRASES, WORDS: WORDS, VERBS: VERBS, LINKS: LINKS, WORDY: WORDY, VAGUE: VAGUE, BOOST: BOOST, UNSTICK: UNSTICK, BLOCK: BLOCK, CHEERS: CHEERS };
})();
