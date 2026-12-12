// Article headers already provide the page title. Keep body headings below it.
export default function writingMarkup() {
  return (tree, file) => {
    if (!file.path?.includes('/articles/')) return
    function visit(node) {
      if (node.tagName === 'h1') node.tagName = 'h2'
      if (node.tagName === 'a' && /^https?:\/\//.test(node.properties?.href)) {
        node.properties.target = '_blank'
        node.properties.rel = ['noreferrer', 'noopener']
      }
      node.children?.forEach(visit)
    }
    visit(tree)
  }
}
