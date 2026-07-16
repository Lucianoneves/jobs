import type { BasicInfo } from "@/types/profile";
import { FormField } from "@/components/ui/FormField";
import { FormSection } from "@/components/ui/FormSection";
import { Input } from "@/components/ui/Input";

interface BasicInfoSectionProps {
  data: BasicInfo;
  onChange: (data: BasicInfo) => void;
}

export function BasicInfoSection({ data, onChange }: BasicInfoSectionProps) {
  const update = (field: keyof BasicInfo, value: string) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <FormSection
      title="Informações Básicas"
      description="Dados pessoais e de contato para o seu perfil profissional."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Nome completo" htmlFor="fullName" required className="sm:col-span-2">
          <Input
            id="fullName"
            value={data.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            placeholder="Seu nome completo"
            required
          />
        </FormField>

        <FormField
          label="E-mail"
          htmlFor="email"
          required
          hint="E-mail da conta (não editável)"
        >
          <Input
            id="email"
            type="email"
            value={data.email}
            readOnly
            className="bg-zinc-100 dark:bg-zinc-800"
          />
        </FormField>

        <FormField label="Telefone" htmlFor="phone" required>
          <Input
            id="phone"
            type="tel"
            value={data.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder="(00) 00000-0000"
            required
          />
        </FormField>

        <FormField label="Data de nascimento" htmlFor="birthDate">
          <Input
            id="birthDate"
            type="date"
            value={data.birthDate}
            onChange={(e) => update("birthDate", e.target.value)}
          />
        </FormField>

        <FormField label="Cidade" htmlFor="city" required>
          <Input
            id="city"
            value={data.city}
            onChange={(e) => update("city", e.target.value)}
            placeholder="Sua cidade"
            required
          />
        </FormField>

        <FormField label="Estado" htmlFor="state" required>
          <Input
            id="state"
            value={data.state}
            onChange={(e) => update("state", e.target.value)}
            placeholder="UF"
            maxLength={2}
            required
          />
        </FormField>

        <FormField label="LinkedIn" htmlFor="linkedin" hint="URL do seu perfil no LinkedIn">
          <Input
            id="linkedin"
            type="url"
            value={data.linkedin}
            onChange={(e) => update("linkedin", e.target.value)}
            placeholder="https://linkedin.com/in/seu-perfil"
          />
        </FormField>

        <FormField label="Portfólio / Site" htmlFor="portfolio">
          <Input
            id="portfolio"
            type="url"
            value={data.portfolio}
            onChange={(e) => update("portfolio", e.target.value)}
            placeholder="https://seu-portfolio.com"
          />
        </FormField>
      </div>
    </FormSection>
  );
}
