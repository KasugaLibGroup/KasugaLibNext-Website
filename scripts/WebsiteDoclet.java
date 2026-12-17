import com.sun.source.doctree.*;
import com.sun.source.util.DocTreePath;
import com.sun.source.util.DocTrees;
import com.sun.source.util.TreePath;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;
import javax.lang.model.SourceVersion;
import javax.lang.model.element.*;
import javax.lang.model.type.TypeMirror;
import javax.lang.model.util.Elements;
import jdk.javadoc.doclet.*;

/**
 * Extracts public and protected Java declarations together with formatted Javadoc.
 *
 * <p>The website build uses this doclet instead of the stock HTML doclet because the
 * documentation browser is a single-page application. Javadoc is rendered to a
 * deliberately small, sanitized HTML subset so links, lists, code blocks, tables and
 * block tags remain useful without shipping arbitrary markup.</p>
 */
public class WebsiteDoclet implements Doclet {
    private Elements elements;
    private DocTrees docTrees;

    @Override public void init(Locale locale, Reporter reporter) {}
    @Override public String getName() { return "Lattice website"; }
    @Override public Set<Option> getSupportedOptions() { return Set.of(); }
    @Override public SourceVersion getSupportedSourceVersion() { return SourceVersion.latestSupported(); }

    private static String join(List<?> values) {
        StringJoiner result = new StringJoiner(", ");
        for (Object value : values) result.add(value.toString());
        return result.toString();
    }

    private static String generics(Parameterizable owner) {
        StringJoiner declarations = new StringJoiner(", ", "<", ">");
        declarations.setEmptyValue("");
        for (TypeParameterElement param : owner.getTypeParameters()) {
            StringJoiner bounds = new StringJoiner(" & ");
            for (TypeMirror bound : param.getBounds()) {
                if (!bound.toString().equals("java.lang.Object")) bounds.add(bound.toString());
            }
            declarations.add(param.getSimpleName() + (bounds.length() == 0 ? "" : " extends " + bounds));
        }
        return declarations.toString();
    }

    private String signature(Element element, String name) {
        StringBuilder text = new StringBuilder();
        for (Modifier modifier : element.getModifiers()) text.append(modifier).append(" ");
        if (element instanceof TypeElement type) {
            String kind = type.getKind() == ElementKind.ANNOTATION_TYPE ? "@interface" : type.getKind().name().toLowerCase(Locale.ROOT);
            text.append(kind).append(" ").append(name).append(generics(type));
            if (type.getKind() == ElementKind.RECORD) {
                StringJoiner fields = new StringJoiner(", ", "(", ")");
                for (RecordComponentElement field : type.getRecordComponents()) fields.add(field.asType() + " " + field);
                text.append(fields);
            }
            if (type.getKind() == ElementKind.CLASS && !type.getSuperclass().toString().equals("java.lang.Object")) {
                text.append(" extends ").append(type.getSuperclass());
            }
            if (!type.getInterfaces().isEmpty() && type.getKind() != ElementKind.ANNOTATION_TYPE) {
                text.append(type.getKind().isInterface() ? " extends " : " implements ").append(join(type.getInterfaces()));
            }
        } else if (element instanceof ExecutableElement method) {
            if (!method.getTypeParameters().isEmpty()) text.append(generics(method)).append(" ");
            if (method.getKind() == ElementKind.METHOD) text.append(method.getReturnType()).append(" ");
            text.append(name);
            StringJoiner parameters = new StringJoiner(", ", "(", ")");
            for (VariableElement parameter : method.getParameters()) {
                String type = parameter.asType().toString();
                if (method.isVarArgs() && parameter.equals(method.getParameters().getLast())) {
                    type = type.substring(0, type.length() - 2) + "...";
                }
                parameters.add(type + " " + parameter.getSimpleName());
            }
            text.append(parameters);
            if (!method.getThrownTypes().isEmpty()) text.append(" throws ").append(join(method.getThrownTypes()));
            if (method.getDefaultValue() != null) text.append(" default ").append(method.getDefaultValue());
        } else {
            text.append(element.asType()).append(" ").append(name);
            if (element instanceof VariableElement field && field.getConstantValue() != null) {
                text.append(" = ").append(elements.getConstantExpression(field.getConstantValue()));
            }
        }
        return text.toString();
    }

    private static String jsonEscape(String value) {
        StringBuilder out = new StringBuilder(value.length() + 16);
        for (int i = 0; i < value.length(); i++) {
            char c = value.charAt(i);
            switch (c) {
                case '"' -> out.append("\\\"");
                case '\\' -> out.append("\\\\");
                case '\b' -> out.append("\\b");
                case '\f' -> out.append("\\f");
                case '\n' -> out.append("\\n");
                case '\r' -> out.append("\\r");
                case '\t' -> out.append("\\t");
                default -> {
                    if (c < 0x20) out.append(String.format(Locale.ROOT, "\\u%04x", (int) c));
                    else out.append(c);
                }
            }
        }
        return out.toString();
    }

    private static String json(Object value) {
        if (value == null) return "null";
        if (value instanceof Boolean bool) return bool.toString();
        if (value instanceof Number number) return number.toString();
        if (value instanceof String string) return "\"" + jsonEscape(string) + "\"";
        if (value instanceof Map<?, ?> map) {
            StringJoiner fields = new StringJoiner(", ", "{", "}");
            for (Map.Entry<?, ?> entry : map.entrySet()) {
                fields.add("\"" + jsonEscape(Objects.toString(entry.getKey())) + "\":" + json(entry.getValue()));
            }
            return fields.toString();
        }
        if (value instanceof Iterable<?> iterable) {
            StringJoiner rows = new StringJoiner(", ", "[", "]");
            for (Object item : iterable) rows.add(json(item));
            return rows.toString();
        }
        return "\"" + jsonEscape(value.toString()) + "\"";
    }

    private static String encodePayload(String doc, Map<String, Object> tags) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("doc", Objects.toString(doc, ""));
        if (tags != null && !tags.isEmpty()) payload.put("tags", tags);
        return Base64.getEncoder().encodeToString(json(payload).getBytes(StandardCharsets.UTF_8));
    }

    private void emit(Element element, String name, String doc, Map<String, Object> tags) {
        System.out.println(String.join("\t",
                element.getKind().name(), name, signature(element, name), encodePayload(doc, tags)));
    }

    private static String summaryOf(String html) {
        if (html == null || html.isBlank()) return "";
        String text = html
                .replaceAll("(?is)<pre[^>]*>.*?</pre>", " ")
                .replaceAll("(?is)<[^>]+>", " ")
                .replace("&nbsp;", " ")
                .replace("&lt;", "<")
                .replace("&gt;", ">")
                .replace("&quot;", "\"")
                .replace("&#39;", "'")
                .replace("&amp;", "&")
                .replaceAll("\\s+", " ")
                .trim();
        if (text.length() <= 220) return text;
        int cut = text.lastIndexOf(' ', 216);
        if (cut < 120) cut = 216;
        return text.substring(0, cut).trim() + "…";
    }

    private static final class Renderer {
        private static final Set<String> ALLOWED_TAGS = Set.of(
                "a", "b", "blockquote", "br", "caption", "code", "dd", "del", "div", "dl", "dt",
                "em", "h1", "h2", "h3", "h4", "h5", "h6", "hr", "i", "ins", "li", "ol", "p",
                "pre", "s", "small", "span", "strong", "sub", "sup", "table", "tbody", "td",
                "tfoot", "th", "thead", "tr", "u", "ul");
        private static final Set<String> VOID_TAGS = Set.of("br", "hr");
        private static final Set<String> BLOCK_CONTAINERS = Set.of(
                "blockquote", "div", "dl", "h1", "h2", "h3", "h4", "h5", "h6", "ol", "pre",
                "table", "ul");
        private static final Set<String> BLOCK_BOUNDARIES = Set.of(
                "blockquote", "div", "dl", "h1", "h2", "h3", "h4", "h5", "h6", "hr", "ol",
                "pre", "table", "ul");
        private static final Set<String> BLOCK_CLOSING = Set.of(
                "blockquote", "caption", "dd", "div", "dl", "dt", "h1", "h2", "h3", "h4", "h5",
                "h6", "li", "ol", "pre", "table", "tbody", "td", "tfoot", "th", "thead", "tr", "ul");

        private final DocCommentTree tree;
        private final TreePath ownerPath;
        private final String ownerTypeName;
        private final Elements elements;
        private final DocTrees docTrees;
        private final StringBuilder out = new StringBuilder();
        private final Deque<String> openTags = new ArrayDeque<>();

        private int preDepth;
        private int blockDepth;
        private boolean openParagraph;
        private boolean allowParagraphs;

        Renderer(DocCommentTree tree, TreePath ownerPath, String ownerTypeName, Elements elements, DocTrees docTrees) {
            this.tree = tree;
            this.ownerPath = ownerPath;
            this.ownerTypeName = ownerTypeName;
            this.elements = elements;
            this.docTrees = docTrees;
        }

        String renderBody(List<? extends DocTree> nodes) {
            out.setLength(0);
            openTags.clear();
            preDepth = 0;
            blockDepth = 0;
            openParagraph = false;
            allowParagraphs = true;
            if (nodes != null) {
                for (DocTree node : nodes) renderNode(node);
            }
            closeParagraph();
            while (!openTags.isEmpty()) emitClose(openTags.pop());
            return out.toString().trim();
        }

        String renderInline(List<? extends DocTree> nodes) {
            StringBuilder saved = new StringBuilder(out);
            Deque<String> savedTags = new ArrayDeque<>(openTags);
            int savedPre = preDepth;
            int savedBlock = blockDepth;
            boolean savedParagraph = openParagraph;
            boolean savedAllow = allowParagraphs;
            out.setLength(0);
            openTags.clear();
            preDepth = 0;
            blockDepth = 0;
            openParagraph = false;
            allowParagraphs = false;
            if (nodes != null) {
                for (DocTree node : nodes) renderNode(node);
            }
            while (!openTags.isEmpty()) emitClose(openTags.pop());
            String result = out.toString();
            out.setLength(0);
            out.append(saved);
            openTags.clear();
            openTags.addAll(savedTags);
            preDepth = savedPre;
            blockDepth = savedBlock;
            openParagraph = savedParagraph;
            allowParagraphs = savedAllow;
            return result;
        }

        private static String escape(String text) {
            if (text == null || text.isEmpty()) return "";
            return text.replace("&", "&amp;")
                    .replace("<", "&lt;")
                    .replace(">", "&gt;")
                    .replace("\"", "&quot;");
        }

        private void ensureParagraph() {
            if (allowParagraphs && preDepth == 0 && blockDepth == 0 && !openParagraph) {
                out.append("<p>");
                openParagraph = true;
            }
        }

        private void closeParagraph() {
            if (openParagraph) {
                out.append("</p>");
                openParagraph = false;
            }
        }

        private void emitClose(String tag) {
            if (tag.equals("table")) {
                out.append("</table></div>");
            } else {
                out.append("</").append(tag).append(">");
            }
            if (tag.equals("pre")) preDepth = Math.max(0, preDepth - 1);
            if (BLOCK_CONTAINERS.contains(tag)) blockDepth = Math.max(0, blockDepth - 1);
        }

        private boolean popUntil(String tag) {
            if (!openTags.contains(tag)) return false;
            if (BLOCK_CLOSING.contains(tag)) closeParagraph();
            while (!openTags.isEmpty()) {
                String open = openTags.pop();
                emitClose(open);
                if (open.equals(tag)) return true;
            }
            return false;
        }

        private void appendText(String text, boolean preserveParagraphs) {
            if (text == null || text.isEmpty()) return;
            if (!preserveParagraphs || preDepth > 0 || blockDepth > 0) {
                if (allowParagraphs && preDepth == 0 && blockDepth == 0 && !text.isBlank()) ensureParagraph();
                out.append(escape(text));
                return;
            }

            String[] parts = text.split("\\R\\s*\\R", -1);
            for (int i = 0; i < parts.length; i++) {
                if (i > 0) closeParagraph();
                String part = parts[i];
                if (part.isBlank()) continue;
                ensureParagraph();
                out.append(escape(part));
            }
        }

        private static String rawAttributeValue(List<? extends DocTree> value) {
            if (value == null) return "";
            StringBuilder text = new StringBuilder();
            for (DocTree node : value) {
                if (node instanceof TextTree t) text.append(t.getBody());
                else if (node instanceof EntityTree e) text.append('&').append(e.getName()).append(';');
                else text.append(node.toString());
            }
            return text.toString();
        }

        private String attributes(String tag, StartElementTree start) {
            StringBuilder result = new StringBuilder();
            for (DocTree child : start.getAttributes()) {
                if (!(child instanceof AttributeTree attr)) continue;
                String name = attr.getName().toString().toLowerCase(Locale.ROOT);
                String value = rawAttributeValue(attr.getValue());
                String safe = null;
                if (tag.equals("a") && name.equals("href")) {
                    String lower = value.trim().toLowerCase(Locale.ROOT);
                    if (lower.startsWith("http://") || lower.startsWith("https://") || lower.startsWith("mailto:")
                            || lower.startsWith("#") || lower.startsWith("?") || lower.startsWith("/")) {
                        safe = value.trim();
                    }
                } else if (tag.equals("a") && name.equals("title")) {
                    safe = value;
                } else if ((tag.equals("td") || tag.equals("th")) && (name.equals("colspan") || name.equals("rowspan"))) {
                    if (value.matches("\\d{1,2}")) safe = value;
                } else if ((tag.equals("td") || tag.equals("th")) && name.equals("scope")) {
                    if (Set.of("row", "col", "rowgroup", "colgroup").contains(value.toLowerCase(Locale.ROOT))) {
                        safe = value.toLowerCase(Locale.ROOT);
                    }
                } else if (tag.equals("ol") && name.equals("start")) {
                    if (value.matches("-?\\d{1,4}")) safe = value;
                }
                if (safe != null) result.append(' ').append(name).append("=\"").append(escape(safe)).append("\"");
            }
            return result.toString();
        }

        private Element resolve(ReferenceTree reference) {
            if (reference == null || tree == null || ownerPath == null) return null;
            try {
                DocTreePath path = DocTreePath.getPath(ownerPath, tree, reference);
                return path == null ? null : docTrees.getElement(path);
            } catch (RuntimeException ignored) {
                return null;
            }
        }

        private static String encode(String value) {
            return URLEncoder.encode(value, StandardCharsets.UTF_8).replace("+", "%20");
        }

        private String linkTarget(Element target) {
            if (target == null) return null;
            if (!(target instanceof TypeElement)) {
                Element enclosing = target.getEnclosingElement();
                if (!(enclosing instanceof TypeElement owner)) return null;
                String qn = owner.getQualifiedName().toString();
                if (qn.isEmpty()) return null;
                String name = target.getSimpleName().toString();
                return "?type=" + encode(qn) + (name.isEmpty() ? "" : "#member-" + encode(name));
            }
            String qn = ((TypeElement) target).getQualifiedName().toString();
            return qn.isEmpty() ? null : "?type=" + encode(qn);
        }

        private String referenceLabel(ReferenceTree reference, Element target) {
            String signature = Objects.toString(reference.getSignature(), "");
            int hash = signature.indexOf('#');
            if (hash >= 0) {
                String after = signature.substring(hash + 1);
                return after.isEmpty() ? signature : after;
            }
            if (target instanceof TypeElement type) return type.getSimpleName().toString();
            if (target != null && !target.getSimpleName().toString().isEmpty()) return target.getSimpleName().toString();
            return signature;
        }

        String referenceName(ReferenceTree reference) {
            Element target = resolve(reference);
            if (target instanceof TypeElement type) return type.getSimpleName().toString();
            if (target != null && !target.getSimpleName().toString().isEmpty()) return target.getSimpleName().toString();
            String signature = Objects.toString(reference.getSignature(), "");
            int hash = signature.indexOf('#');
            if (hash >= 0) return signature.substring(hash + 1);
            int dot = signature.lastIndexOf('.');
            return dot >= 0 ? signature.substring(dot + 1) : signature;
        }

        String referenceTarget(ReferenceTree reference) {
            Element target = resolve(reference);
            if (target instanceof TypeElement type) return type.getQualifiedName().toString();
            return null;
        }

        private String renderReference(ReferenceTree reference, boolean codeStyle) {
            Element target = resolve(reference);
            String label = referenceLabel(reference, target);
            String href = linkTarget(target);
            String inner = escape(label);
            if (codeStyle) inner = "<code>" + inner + "</code>";
            if (href != null) return "<a href=\"" + escape(href) + "\">" + inner + "</a>";
            return inner;
        }

        private void renderNode(DocTree node) {
            if (node == null) return;
            if (node instanceof TextTree text) {
                appendText(text.getBody(), true);
                return;
            }
            if (node instanceof CommentTree) {
                return;
            }
            if (node instanceof EntityTree entity) {
                String chars = docTrees.getCharacters(entity);
                if (chars == null) chars = "&" + entity.getName() + ";";
                appendText(chars, false);
                return;
            }
            if (node instanceof LiteralTree literal) {
                if (allowParagraphs && preDepth == 0 && blockDepth == 0) ensureParagraph();
                String body = escape(literal.getBody().getBody());
                out.append(literal.getKind() == DocTree.Kind.CODE ? "<code>" + body + "</code>" : body);
                return;
            }
            if (node instanceof LinkTree link) {
                if (allowParagraphs && preDepth == 0 && blockDepth == 0) ensureParagraph();
                boolean plain = link.getKind() == DocTree.Kind.LINK_PLAIN;
                List<? extends DocTree> label = link.getLabel();
                if (label == null || label.isEmpty()) {
                    out.append(renderReference(link.getReference(), !plain));
                } else {
                    Element target = resolve(link.getReference());
                    String href = linkTarget(target);
                    String rendered = renderInline(label);
                    String inner = plain ? rendered : "<code>" + rendered + "</code>";
                    out.append(href == null ? inner : "<a href=\"" + escape(href) + "\">" + inner + "</a>");
                }
                return;
            }
            if (node instanceof ReferenceTree reference) {
                if (allowParagraphs && preDepth == 0 && blockDepth == 0) ensureParagraph();
                out.append(renderReference(reference, true));
                return;
            }
            if (node instanceof ValueTree value) {
                if (allowParagraphs && preDepth == 0 && blockDepth == 0) ensureParagraph();
                Element target = resolve(value.getReference());
                if (target instanceof VariableElement field && field.getConstantValue() != null) {
                    out.append("<code>").append(escape(elements.getConstantExpression(field.getConstantValue()))).append("</code>");
                } else {
                    out.append(renderReference(value.getReference(), true));
                }
                return;
            }
            if (node instanceof SummaryTree summary) {
                out.append(renderInline(summary.getSummary()));
                return;
            }
            if (node instanceof IndexTree || node instanceof InheritDocTree || node instanceof DocRootTree) {
                return;
            }
            if (node instanceof UnknownInlineTagTree unknown) {
                out.append(renderInline(unknown.getContent()));
                return;
            }
            if (node instanceof ErroneousTree bad) {
                appendText(bad.getBody(), false);
                return;
            }
            if (node instanceof StartElementTree start) {
                String tag = start.getName().toString().toLowerCase(Locale.ROOT);
                if (!ALLOWED_TAGS.contains(tag)) return;
                String attrs = attributes(tag, start);
                if (tag.equals("p")) {
                    closeParagraph();
                    if (start.isSelfClosing()) {
                        out.append("<p></p>");
                    } else {
                        out.append("<p").append(attrs).append(">");
                        openParagraph = true;
                    }
                    return;
                }
                if (tag.equals("hr")) {
                    closeParagraph();
                    out.append("<hr").append(attrs).append(">");
                    return;
                }
                if (VOID_TAGS.contains(tag)) {
                    if (tag.equals("br") && allowParagraphs && preDepth == 0 && blockDepth == 0) ensureParagraph();
                    out.append("<").append(tag).append(attrs).append(">");
                    return;
                }
                if (BLOCK_BOUNDARIES.contains(tag)) closeParagraph();
                else if (allowParagraphs && preDepth == 0 && blockDepth == 0) ensureParagraph();

                if (tag.equals("table")) {
                    out.append("<div class=\"api-table-wrap\"><table").append(attrs).append(">");
                    openTags.push("table");
                } else {
                    out.append("<").append(tag).append(attrs).append(">");
                    openTags.push(tag);
                }
                if (start.isSelfClosing()) {
                    emitClose(openTags.pop());
                    return;
                }
                if (tag.equals("pre")) preDepth++;
                if (BLOCK_CONTAINERS.contains(tag)) blockDepth++;
                return;
            }
            if (node instanceof EndElementTree end) {
                String tag = end.getName().toString().toLowerCase(Locale.ROOT);
                if (!ALLOWED_TAGS.contains(tag)) return;
                if (tag.equals("p")) {
                    closeParagraph();
                    return;
                }
                if (tag.equals("hr") || VOID_TAGS.contains(tag)) return;
                popUntil(tag);
                return;
            }
            if (node instanceof IdentifierTree identifier) {
                appendText(identifier.getName().toString(), false);
            }
        }
    }

    private Map<String, Object> collectTags(DocCommentTree tree, Renderer renderer) {
        if (tree == null) return null;
        List<Map<String, Object>> typeParams = new ArrayList<>();
        List<Map<String, Object>> params = new ArrayList<>();
        List<Map<String, Object>> throwsList = new ArrayList<>();
        List<String> seeList = new ArrayList<>();
        List<Map<String, Object>> notes = new ArrayList<>();
        String returns = "";
        String since = "";
        String deprecated = "";

        for (DocTree tag : tree.getBlockTags()) {
            if (tag instanceof ParamTree param) {
                Map<String, Object> entry = new LinkedHashMap<>();
                entry.put("name", param.getName().getName());
                entry.put("doc", renderer.renderBody(param.getDescription()));
                (param.isTypeParameter() ? typeParams : params).add(entry);
            } else if (tag instanceof ReturnTree ret) {
                returns = renderer.renderBody(ret.getDescription());
            } else if (tag instanceof ThrowsTree thrown) {
                Map<String, Object> entry = new LinkedHashMap<>();
                entry.put("name", renderer.referenceName(thrown.getExceptionName()));
                String target = renderer.referenceTarget(thrown.getExceptionName());
                if (target != null) entry.put("target", target);
                entry.put("doc", renderer.renderBody(thrown.getDescription()));
                throwsList.add(entry);
            } else if (tag instanceof SeeTree see) {
                String html = renderer.renderInline(see.getReference()).trim();
                if (!html.isEmpty()) seeList.add(html);
            } else if (tag instanceof SinceTree sinceTag) {
                since = renderer.renderBody(sinceTag.getBody());
            } else if (tag instanceof DeprecatedTree deprecatedTag) {
                deprecated = renderer.renderBody(deprecatedTag.getBody());
            } else if (tag instanceof UnknownBlockTagTree unknown) {
                String name = unknown.getTagName().toLowerCase(Locale.ROOT);
                if (name.equals("apinote") || name.equals("implspec") || name.equals("implnote")) {
                    Map<String, Object> entry = new LinkedHashMap<>();
                    entry.put("tag", name);
                    entry.put("doc", renderer.renderBody(unknown.getContent()));
                    notes.add(entry);
                }
            }
        }

        Map<String, Object> result = new LinkedHashMap<>();
        if (!typeParams.isEmpty()) result.put("typeParams", typeParams);
        if (!params.isEmpty()) result.put("params", params);
        if (!returns.isEmpty()) result.put("returns", returns);
        if (!throwsList.isEmpty()) result.put("throws", throwsList);
        if (!seeList.isEmpty()) result.put("see", seeList);
        if (!since.isEmpty()) result.put("since", since);
        if (!deprecated.isEmpty()) result.put("deprecated", deprecated);
        if (!notes.isEmpty()) result.put("notes", notes);
        return result;
    }

    private TreePath treePath(Element element) {
        try {
            return docTrees.getPath(element);
        } catch (RuntimeException ignored) {
            return null;
        }
    }

    @Override public boolean run(DocletEnvironment env) {
        elements = env.getElementUtils();
        docTrees = env.getDocTrees();
        Set<String> packages = new LinkedHashSet<>();

        for (Element element : env.getIncludedElements()) {
            if (!(element instanceof TypeElement type)) continue;
            TreePath typePath = treePath(type);
            if (typePath == null) continue;
            String source = typePath.getCompilationUnit().getSourceFile().getName();
            String pkg = elements.getPackageOf(type).getQualifiedName().toString();
            String qn = type.getQualifiedName().toString();
            System.out.println("SOURCE\t" + source + "\t" + pkg + "\t" + qn);
            packages.add(pkg);

            DocCommentTree typeTree = docTrees.getDocCommentTree(type);
            Renderer typeRenderer = new Renderer(typeTree, typePath, qn, elements, docTrees);
            String typeDoc = typeTree == null ? "" : typeRenderer.renderBody(typeTree.getFullBody());
            Map<String, Object> typeTags = collectTags(typeTree, typeRenderer);

            Map<String, String> recordParams = new HashMap<>();
            if (type.getKind() == ElementKind.RECORD && typeTags != null) {
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> params = (List<Map<String, Object>>) typeTags.get("params");
                if (params != null) {
                    for (Map<String, Object> param : params) {
                        recordParams.put(Objects.toString(param.get("name")), Objects.toString(param.get("doc"), ""));
                    }
                }
            }

            emit(type, type.getSimpleName().toString(), typeDoc, typeTags);

            for (Element member : type.getEnclosedElements()) {
                if (member instanceof TypeElement || !env.isIncluded(member)) continue;
                String name = member.getKind() == ElementKind.CONSTRUCTOR
                        ? type.getSimpleName().toString()
                        : member.getSimpleName().toString();
                DocCommentTree memberTree = docTrees.getDocCommentTree(member);
                TreePath memberPath = treePath(member);
                Renderer memberRenderer = new Renderer(memberTree, memberPath, qn, elements, docTrees);
                String memberDoc = memberTree == null ? "" : memberRenderer.renderBody(memberTree.getFullBody());
                if (memberDoc.isEmpty() && member.getKind() == ElementKind.RECORD_COMPONENT) {
                    memberDoc = recordParams.getOrDefault(name, "");
                }
                Map<String, Object> memberTags = collectTags(memberTree, memberRenderer);
                emit(member, name, memberDoc, memberTags);
            }
        }

        for (String pkg : packages) {
            PackageElement packageElement = elements.getPackageElement(pkg);
            if (packageElement == null) continue;
            DocCommentTree packageTree;
            try {
                packageTree = docTrees.getDocCommentTree(packageElement);
            } catch (RuntimeException ignored) {
                continue;
            }
            if (packageTree == null) continue;
            Renderer packageRenderer = new Renderer(packageTree, null, pkg, elements, docTrees);
            String packageDoc = packageRenderer.renderBody(packageTree.getFullBody());
            if (packageDoc.isEmpty()) continue;
            Map<String, Object> packageTags = collectTags(packageTree, packageRenderer);
            System.out.println("PACKAGE\t" + pkg + "\t" + pkg + "\t" + encodePayload(packageDoc, packageTags));
        }
        return true;
    }
}
