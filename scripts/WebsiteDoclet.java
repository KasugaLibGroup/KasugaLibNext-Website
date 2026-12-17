import java.nio.charset.StandardCharsets;
import java.util.*;
import javax.lang.model.SourceVersion;
import javax.lang.model.element.*;
import javax.lang.model.type.TypeMirror;
import javax.lang.model.util.Elements;
import jdk.javadoc.doclet.*;

public class WebsiteDoclet implements Doclet {
    private Elements elements;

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

    private void emit(Element element, String name) {
        String comment = Objects.toString(elements.getDocComment(element), "").strip();
        String encoded = Base64.getEncoder().encodeToString(comment.getBytes(StandardCharsets.UTF_8));
        System.out.println(String.join("\t", element.getKind().name(), name, signature(element, name), encoded));
    }

    @Override public boolean run(DocletEnvironment env) {
        elements = env.getElementUtils();
        for (Element element : env.getIncludedElements()) {
            if (!(element instanceof TypeElement type)) continue;
            String source = env.getDocTrees().getPath(type).getCompilationUnit().getSourceFile().getName();
            System.out.println("SOURCE\t" + source + "\t" + elements.getPackageOf(type) + "\t" + type.getQualifiedName());
            emit(type, type.getSimpleName().toString());
            for (Element member : type.getEnclosedElements()) {
                if (member instanceof TypeElement || !env.isIncluded(member)) continue;
                String name = member.getKind() == ElementKind.CONSTRUCTOR ? type.getSimpleName().toString() : member.getSimpleName().toString();
                emit(member, name);
            }
        }
        return true;
    }
}
