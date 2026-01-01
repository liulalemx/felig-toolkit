import stem from "./stemmer.js"
import { sera_transliterate, felig_transliterate } from "./transliterator.js"
import lexAnalyze from "./lexical_analyzer.js"
import rmvStopwrd from "./stopword_remover.js"
import indexer from "./indexer.js"
import weigh_terms from "./term_weighter.js"
import Search from "./search.js"

const felig_toolkit = {
  stem,
  sera_transliterate,
  felig_transliterate,
  lexAnalyze,
  rmvStopwrd,
  indexer,
  weigh_terms,
  Search,
}

export default felig_toolkit
