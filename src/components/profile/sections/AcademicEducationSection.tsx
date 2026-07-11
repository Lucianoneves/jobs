import type { AcademicEducation, EducationLevel } from "@/types/profile";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { FormSection } from "@/components/ui/FormSection";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

interface AcademicEducationSectionProps {
  items: AcademicEducation[];
  onChange: (items: AcademicEducation[]) => void;
}

const educationLevels: { value: EducationLevel; label: string }[] = [
  { value: "fundamental", label: "Ensino Fundamental" },
  { value: "medio", label: "Ensino Médio" },
  { value: "tecnico", label: "Técnico" },
  { value: "graduacao", label: "Graduação" },
  { value: "pos-graduacao", label: "Pós-graduação" },
  { value: "mestrado", label: "Mestrado" },
  { value: "doutorado", label: "Doutorado" },
];

export function AcademicEducationSection({
  items,
  onChange,
}: AcademicEducationSectionProps) {
  const updateItem = (id: string, field: keyof AcademicEducation, value: string | boolean) => {
    onChange(
      items.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const addItem = () => {
    onChange([
      ...items,
      {
        id: crypto.randomUUID(),
        institution: "",
        course: "",
        level: "",
        startDate: "",
        endDate: "",
        inProgress: false,
      },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      onChange(items.filter((item) => item.id !== id));
    }
  };

  return (
    <FormSection
      title="Formação Acadêmica"
      description="Adicione sua formação escolar e cursos superiores."
    >
      <div className="space-y-6">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                Formação {index + 1}
              </span>
              {items.length > 1 && (
                <Button variant="danger" onClick={() => removeItem(item.id)}>
                  Remover
                </Button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Instituição" htmlFor={`institution-${item.id}`} required>
                <Input
                  id={`institution-${item.id}`}
                  value={item.institution}
                  onChange={(e) => updateItem(item.id, "institution", e.target.value)}
                  placeholder="Nome da instituição"
                  required
                />
              </FormField>

              <FormField label="Curso" htmlFor={`course-${item.id}`} required>
                <Input
                  id={`course-${item.id}`}
                  value={item.course}
                  onChange={(e) => updateItem(item.id, "course", e.target.value)}
                  placeholder="Nome do curso"
                  required
                />
              </FormField>

              <FormField label="Nível" htmlFor={`level-${item.id}`}>
                <Select
                  id={`level-${item.id}`}
                  value={item.level}
                  onChange={(e) => updateItem(item.id, "level", e.target.value)}
                >
                  <option value="">Selecione</option>
                  {educationLevels.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </Select>
              </FormField>

              <div className="flex items-end">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                  <input
                    type="checkbox"
                    checked={item.inProgress}
                    onChange={(e) => updateItem(item.id, "inProgress", e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                  />
                  Em andamento
                </label>
              </div>

              <FormField label="Data de início" htmlFor={`edu-start-${item.id}`}>
                <Input
                  id={`edu-start-${item.id}`}
                  type="month"
                  value={item.startDate}
                  onChange={(e) => updateItem(item.id, "startDate", e.target.value)}
                />
              </FormField>

              <FormField label="Data de conclusão" htmlFor={`edu-end-${item.id}`}>
                <Input
                  id={`edu-end-${item.id}`}
                  type="month"
                  value={item.endDate}
                  onChange={(e) => updateItem(item.id, "endDate", e.target.value)}
                  disabled={item.inProgress}
                />
              </FormField>
            </div>
          </div>
        ))}
      </div>

      <Button variant="secondary" onClick={addItem} className="mt-4">
        + Adicionar formação
      </Button>
    </FormSection>
  );
}
