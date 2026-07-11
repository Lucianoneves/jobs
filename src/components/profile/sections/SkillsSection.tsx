import type { Skill } from "@/types/profile";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { FormSection } from "@/components/ui/FormSection";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

interface SkillsSectionProps {
  items: Skill[];
  onChange: (items: Skill[]) => void;
}

const skillLevels = [
  { value: "basico", label: "Básico" },
  { value: "intermediario", label: "Intermediário" },
  { value: "avancado", label: "Avançado" },
];

export function SkillsSection({ items, onChange }: SkillsSectionProps) {
  const updateItem = (id: string, field: keyof Skill, value: string) => {
    onChange(
      items.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const addItem = () => {
    onChange([...items, { id: crypto.randomUUID(), name: "", level: "" }]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      onChange(items.filter((item) => item.id !== id));
    }
  };

  return (
    <FormSection
      title="Habilidades"
      description="Informe suas competências técnicas e comportamentais."
    >
      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={item.id} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <FormField
              label={index === 0 ? "Habilidade" : undefined}
              htmlFor={`skill-name-${item.id}`}
              className="flex-1"
            >
              <Input
                id={`skill-name-${item.id}`}
                value={item.name}
                onChange={(e) => updateItem(item.id, "name", e.target.value)}
                placeholder="Ex: React, Comunicação, Excel"
              />
            </FormField>

            <FormField
              label={index === 0 ? "Nível" : undefined}
              htmlFor={`skill-level-${item.id}`}
              className="w-full sm:w-44"
            >
              <Select
                id={`skill-level-${item.id}`}
                value={item.level}
                onChange={(e) => updateItem(item.id, "level", e.target.value)}
              >
                <option value="">Selecione</option>
                {skillLevels.map((level) => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </Select>
            </FormField>

            {items.length > 1 && (
              <Button
                variant="danger"
                onClick={() => removeItem(item.id)}
                className="sm:mb-0.5"
              >
                Remover
              </Button>
            )}
          </div>
        ))}
      </div>

      <Button variant="secondary" onClick={addItem} className="mt-4">
        + Adicionar habilidade
      </Button>
    </FormSection>
  );
}
