import type { ProfessionalExperience } from "@/types/profile";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { FormSection } from "@/components/ui/FormSection";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

interface ProfessionalExperienceSectionProps {
  items: ProfessionalExperience[];
  onChange: (items: ProfessionalExperience[]) => void;
}

export function ProfessionalExperienceSection({
  items,
  onChange,
}: ProfessionalExperienceSectionProps) {
  const updateItem = (
    id: string,
    field: keyof ProfessionalExperience,
    value: string | boolean
  ) => {
    onChange(
      items.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const addItem = () => {
    onChange([
      ...items,
      {
        id: crypto.randomUUID(),
        company: "",
        role: "",
        startDate: "",
        endDate: "",
        current: false,
        description: "",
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
      title="Experiência Profissional"
      description="Liste suas experiências de trabalho, estágios e projetos relevantes."
    >
      <div className="space-y-6">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                Experiência {index + 1}
              </span>
              {items.length > 1 && (
                <Button variant="danger" onClick={() => removeItem(item.id)}>
                  Remover
                </Button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Empresa" htmlFor={`company-${item.id}`} required>
                <Input
                  id={`company-${item.id}`}
                  value={item.company}
                  onChange={(e) => updateItem(item.id, "company", e.target.value)}
                  placeholder="Nome da empresa"
                  required
                />
              </FormField>

              <FormField label="Cargo" htmlFor={`role-${item.id}`} required>
                <Input
                  id={`role-${item.id}`}
                  value={item.role}
                  onChange={(e) => updateItem(item.id, "role", e.target.value)}
                  placeholder="Seu cargo"
                  required
                />
              </FormField>

              <FormField label="Data de início" htmlFor={`exp-start-${item.id}`}>
                <Input
                  id={`exp-start-${item.id}`}
                  type="month"
                  value={item.startDate}
                  onChange={(e) => updateItem(item.id, "startDate", e.target.value)}
                />
              </FormField>

              <FormField label="Data de saída" htmlFor={`exp-end-${item.id}`}>
                <Input
                  id={`exp-end-${item.id}`}
                  type="month"
                  value={item.endDate}
                  onChange={(e) => updateItem(item.id, "endDate", e.target.value)}
                  disabled={item.current}
                />
              </FormField>

              <div className="flex items-end sm:col-span-2">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                  <input
                    type="checkbox"
                    checked={item.current}
                    onChange={(e) => updateItem(item.id, "current", e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                  />
                  Trabalho atual
                </label>
              </div>

              <FormField
                label="Descrição das atividades"
                htmlFor={`description-${item.id}`}
                className="sm:col-span-2"
              >
                <Textarea
                  id={`description-${item.id}`}
                  value={item.description}
                  onChange={(e) => updateItem(item.id, "description", e.target.value)}
                  placeholder="Descreva suas principais responsabilidades e conquistas..."
                  rows={4}
                />
              </FormField>
            </div>
          </div>
        ))}
      </div>

      <Button variant="secondary" onClick={addItem} className="mt-4">
        + Adicionar experiência
      </Button>
    </FormSection>
  );
}
