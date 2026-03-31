import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { Empresa, Lead, Product, Proposal, User } from "@/lib/types";

interface ProposalPDFProps {
  proposal: Proposal;
  empresa: Empresa;
  lead: Lead;
  products: Product[];
  user: User | null;
}

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: "Helvetica",
    fontSize: 11,
    color: "#1e293b",
  },
  coverPage: {
    padding: 40,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    height: "100%",
  },
  coverTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1e40af",
    marginBottom: 20,
    textAlign: "center",
  },
  coverCompany: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
  },
  coverSlogan: {
    fontSize: 14,
    fontStyle: "italic",
    color: "#64748b",
    marginBottom: 40,
    textAlign: "center",
  },
  coverLead: {
    fontSize: 14,
    marginBottom: 4,
    textAlign: "center",
  },
  coverDate: {
    position: "absolute",
    bottom: 60,
    fontSize: 12,
    color: "#64748b",
    textAlign: "center",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1e40af",
    marginBottom: 12,
    borderBottom: "2 solid #1e40af",
    paddingBottom: 6,
  },
  text: {
    marginBottom: 6,
    lineHeight: 1.5,
  },
  label: {
    fontWeight: "bold",
    marginRight: 4,
  },
  table: {
    display: "flex",
    width: "100%",
    marginTop: 10,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#1e40af",
    color: "#ffffff",
    padding: 8,
    fontWeight: "bold",
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1 solid #e2e8f0",
    padding: 8,
  },
  tableRowTotal: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9",
    padding: 8,
    fontWeight: "bold",
  },
  tableCol1: {
    width: "40%",
  },
  tableCol2: {
    width: "30%",
  },
  tableCol3: {
    width: "30%",
    textAlign: "right",
  },
  productFeatures: {
    fontSize: 9,
    color: "#64748b",
    marginTop: 2,
  },
  list: {
    marginLeft: 15,
    marginTop: 8,
  },
  listItem: {
    marginBottom: 6,
    flexDirection: "row",
  },
  bullet: {
    marginRight: 8,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: "center",
    fontSize: 10,
    color: "#64748b",
  },
});

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
};

const formatCNPJ = (cnpj: string) => {
  return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
};

export function ProposalPDF({ proposal, empresa, lead, products, user }: ProposalPDFProps) {
  const totalPrice = products.reduce((sum, product) => sum + product.price, 0);
  const proposalDate = new Date(proposal.date).toLocaleDateString("pt-BR");

  return (
    <Document>
      <Page size="A4" style={styles.coverPage}>
        <Text style={styles.coverTitle}>PROPOSTA COMERCIAL</Text>
        <Text style={styles.coverCompany}>{empresa.name}</Text>
        {empresa.slogan && <Text style={styles.coverSlogan}>{empresa.slogan}</Text>}
        <View style={{ marginTop: 40 }}>
          <Text style={styles.coverLead}>Para:</Text>
          <Text style={styles.coverLead}>
            <Text style={styles.label}>{lead.razaoSocial}</Text>
          </Text>
          <Text style={styles.coverLead}>CNPJ: {formatCNPJ(lead.cnpj)}</Text>
        </View>
        <Text style={styles.coverDate}>
          {proposal.location} - {proposalDate}
        </Text>
      </Page>

      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DADOS DO CONSULTOR</Text>
          <Text style={styles.text}>
            <Text style={styles.label}>Nome:</Text> {user?.name || "N/A"}
          </Text>
          <Text style={styles.text}>
            <Text style={styles.label}>Email:</Text> {user?.email || "N/A"}
          </Text>
          <Text style={styles.text}>
            <Text style={styles.label}>Telefone:</Text> {user?.phone || "N/A"}
          </Text>
          <Text style={styles.text}>
            <Text style={styles.label}>Cargo:</Text> {user?.role || "N/A"}
          </Text>
          <Text style={styles.text}>
            <Text style={styles.label}>Motivo do Contato:</Text>
          </Text>
          <Text style={{ ...styles.text, marginLeft: 15 }}>
            {proposal.motivoContato}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>QUEM SOMOS</Text>
          <Text style={{ ...styles.text, textAlign: "justify" }}>
            {empresa.quemSomos}
          </Text>
        </View>

        <Text style={styles.footer}>{empresa.name}</Text>
      </Page>

      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>OPORTUNIDADES</Text>

          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={styles.tableCol1}>Produto</Text>
              <Text style={styles.tableCol2}>Velocidade</Text>
              <Text style={styles.tableCol3}>Valor Mensal</Text>
            </View>

            {products.map((product, index) => (
              <View key={index}>
                <View style={styles.tableRow}>
                  <View style={styles.tableCol1}>
                    <Text>{product.name}</Text>
                    {product.features.length > 0 && (
                      <Text style={styles.productFeatures}>
                        {product.features.join(", ")}
                      </Text>
                    )}
                  </View>
                  <Text style={styles.tableCol2}>{product.speed || "N/A"}</Text>
                  <Text style={styles.tableCol3}>{formatCurrency(product.price)}</Text>
                </View>
              </View>
            ))}

            <View style={styles.tableRowTotal}>
              <Text style={{ ...styles.tableCol1, ...styles.tableCol2, width: "70%" }}>
                TOTAL
              </Text>
              <Text style={styles.tableCol3}>{formatCurrency(totalPrice)}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.footer}>{empresa.name}</Text>
      </Page>

      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DOCUMENTAÇÃO NECESSÁRIA</Text>
          <View style={styles.list}>
            <View style={styles.listItem}>
              <Text style={styles.bullet}>•</Text>
              <Text>Contrato Social da empresa</Text>
            </View>
            <View style={styles.listItem}>
              <Text style={styles.bullet}>•</Text>
              <Text>CNH ou RG do responsável legal</Text>
            </View>
            <View style={styles.listItem}>
              <Text style={styles.bullet}>•</Text>
              <Text>E-mail do responsável</Text>
            </View>
            <View style={styles.listItem}>
              <Text style={styles.bullet}>•</Text>
              <Text>Telefone fixo e celular para contato</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>LOGÍSTICA E PROCESSO</Text>
          <View style={styles.list}>
            <View style={styles.listItem}>
              <Text style={styles.label}>1.</Text>
              <Text>Envio da proposta comercial para análise</Text>
            </View>
            <View style={styles.listItem}>
              <Text style={styles.label}>2.</Text>
              <Text>Análise e aprovação da documentação</Text>
            </View>
            <View style={styles.listItem}>
              <Text style={styles.label}>3.</Text>
              <Text>Assinatura do contrato de prestação de serviços</Text>
            </View>
            <View style={styles.listItem}>
              <Text style={styles.label}>4.</Text>
              <Text>Instalação e ativação dos serviços contratados</Text>
            </View>
          </View>
        </View>

        <Text style={styles.footer}>{empresa.name}</Text>
      </Page>

      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SERVIÇOS ADICIONAIS</Text>
          <View style={styles.list}>
            <View style={styles.listItem}>
              <Text style={styles.bullet}>•</Text>
              <Text>Notebooks corporativos</Text>
            </View>
            <View style={styles.listItem}>
              <Text style={styles.bullet}>•</Text>
              <Text>Telefonia em nuvem</Text>
            </View>
            <View style={styles.listItem}>
              <Text style={styles.bullet}>•</Text>
              <Text>Softphone para dispositivos móveis</Text>
            </View>
            <View style={styles.listItem}>
              <Text style={styles.bullet}>•</Text>
              <Text>0800 Empresarial</Text>
            </View>
            <View style={styles.listItem}>
              <Text style={styles.bullet}>•</Text>
              <Text>Microsoft 365 Business</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>CONCLUSÃO</Text>
          <Text style={{ ...styles.text, textAlign: "justify" }}>
            Agradecemos a oportunidade de apresentar esta proposta comercial. Nossa equipe
            está à disposição para esclarecer quaisquer dúvidas e fornecer informações
            adicionais que se façam necessárias. Estamos comprometidos em oferecer soluções
            de alta qualidade que atendam às necessidades específicas de sua empresa,
            garantindo excelência no atendimento e suporte técnico especializado.
          </Text>
        </View>

        <Text style={styles.footer}>{empresa.name}</Text>
      </Page>

      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>POR QUE CONFIAR NA {empresa.name.toUpperCase()}</Text>
          <Text style={{ ...styles.text, textAlign: "justify", marginBottom: 10 }}>
            Nossa empresa é reconhecida no mercado pela excelência na prestação de
            serviços de telecomunicações. Com anos de experiência, oferecemos soluções
            personalizadas que atendem às necessidades específicas de cada cliente.
          </Text>
          <Text style={{ ...styles.text, textAlign: "justify" }}>
            Contamos com uma equipe altamente qualificada, infraestrutura moderna e
            suporte técnico disponível para garantir a satisfação e o sucesso de
            nossos parceiros comerciais. Sua empresa merece o melhor, e estamos prontos
            para entregar resultados excepcionais.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>CONTATO</Text>
          <Text style={styles.text}>
            <Text style={styles.label}>Endereço:</Text> {empresa.address}
          </Text>
          {empresa.website && (
            <Text style={styles.text}>
              <Text style={styles.label}>Website:</Text> {empresa.website}
            </Text>
          )}
          {empresa.phone0800 && (
            <Text style={styles.text}>
              <Text style={styles.label}>Telefone:</Text> {empresa.phone0800}
            </Text>
          )}
          {empresa.socialMedia && (
            <View style={{ marginTop: 10 }}>
              <Text style={styles.label}>Redes Sociais:</Text>
              {empresa.socialMedia.instagram && (
                <Text style={styles.text}>Instagram: {empresa.socialMedia.instagram}</Text>
              )}
              {empresa.socialMedia.facebook && (
                <Text style={styles.text}>Facebook: {empresa.socialMedia.facebook}</Text>
              )}
              {empresa.socialMedia.linkedin && (
                <Text style={styles.text}>LinkedIn: {empresa.socialMedia.linkedin}</Text>
              )}
            </View>
          )}
        </View>

        <Text style={styles.footer}>
          {empresa.name} - Conectando seu negócio ao futuro
        </Text>
      </Page>
    </Document>
  );
}
