import {taxConsultationTranslations} from './tax-consultation-translations.ts';
import { planTranslations } from './plan-translations.ts';
import { editorialTranslations } from './editorial-translations.ts';
import { commercialRefinementTranslations } from './commercial-refinement-translations.ts';
import { commercialPrivacyTranslations } from './commercial-privacy-translations.ts';
// Copy used only by the public landing demonstrations.
import { roiTranslations } from './roi-translations.ts';
export const discoveryTranslations: Record<string, readonly [string, string]> = {
  ...roiTranslations,
  ...editorialTranslations,
  ...planTranslations,
  ...taxConsultationTranslations,
  ...commercialPrivacyTranslations,
  ...commercialRefinementTranslations,
  "Simples tradicional": [
    "Standard Simples",
    "Simples tradicional"
  ],
  "Simples híbrido": [
    "Hybrid Simples",
    "Simples híbrido"
  ],
  "Altere o regime tributário e veja como sua decisão de compra pode mudar.": [
    "Change the tax scenario and see how your purchasing decision may change.",
    "Cambia el régimen tributario y observa cómo puede cambiar tu decisión de compra."
  ],
  "Simular créditos integralmente elegíveis e aproveitáveis": [
    "Simulate fully eligible and usable credits",
    "Simular créditos íntegramente elegibles y aprovechables"
  ],
  "Marque somente para explorar essa hipótese. Créditos não são automáticos nem garantidos.": [
    "Check only to explore this assumption. Credits are neither automatic nor guaranteed.",
    "Marca solo para explorar esta hipótesis. Los créditos no son automáticos ni están garantizados."
  ],
  "Nesta hipótese, B custa mais na nota, mas representa menos para a empresa após os créditos simulados.": [
    "Under this assumption, B costs more on the invoice but represents a lower cost after simulated credits.",
    "En esta hipótesis, B cuesta más en la factura, pero representa un menor costo tras los créditos simulados."
  ],
  "Sem confirmar a hipótese de créditos, A continua com o menor custo. Compare também frete e condições de pagamento.": [
    "Without confirming the credit assumption, A still has the lowest cost. Also compare shipping and payment terms.",
    "Sin confirmar la hipótesis de créditos, A sigue teniendo el menor costo. Compara también el envío y las condiciones de pago."
  ],
  "Sem descontar créditos, A exige menos dinheiro nesta compra. Compare também frete e condições de pagamento.": [
    "Without deducting credits, A requires less money for this purchase. Also compare shipping and payment terms.",
    "Sin descontar créditos, A requiere menos dinero en esta compra. Compara también el envío y las condiciones de pago."
  ],
  "Ver o impacto no preço": [
    "See the impact on price",
    "Ver el impacto en el precio"
  ],
  "Menor custo": [
    "Lower cost",
    "Menor costo"
  ],
  "Maior custo": [
    "Higher cost",
    "Mayor costo"
  ],
  "Valor da compra": [
    "Purchase amount",
    "Valor de la compra"
  ],
  "Crédito utilizado nesta simulação": [
    "Credit used in this simulation",
    "Crédito utilizado en esta simulación"
  ],
  "Quanto essa compra representa para sua empresa": [
    "What this purchase represents for your business",
    "Lo que esta compra representa para tu empresa"
  ],
  "Entender regimes, créditos e condições": [
    "Understand tax scenarios, credits and terms",
    "Entender regímenes, créditos y condiciones"
  ],
  "O que muda quando o custo ou o preço mudam?": [
    "What changes when costs or prices change?",
    "¿Qué cambia cuando cambian el costo o el precio?"
  ],
  "Altere os valores e acompanhe quanto sobra em cada venda.": [
    "Change the values and see how much remains from each sale.",
    "Cambia los valores y observa cuánto queda en cada venta."
  ],
  "Taxas e contribuição desejada": [
    "Rates and desired contribution",
    "Tasas y contribución deseada"
  ],
  "Uma compra, três decisões possíveis.": [
    "One purchase, three possible decisions.",
    "Una compra, tres decisiones posibles."
  ],
  "Compare outro preço, negocie a compra ou teste um desconto. Veja o efeito no que sobra por venda.": [
    "Compare another price, negotiate the purchase or test a discount. See the effect on what remains from each sale.",
    "Compara otro precio, negocia la compra o prueba un descuento. Mira el efecto en lo que queda por venta."
  ],
  "Escolha uma etapa e acompanhe como a informação da compra vira uma referência de preço.": [
    "Choose a step and follow how purchase information becomes a pricing reference.",
    "Elige una etapa y observa cómo la información de compra se convierte en una referencia de precio."
  ]
};
