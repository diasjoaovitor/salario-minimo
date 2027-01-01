// Série 1619 do Banco Central, a partir de julho de 1994, quando o real entrou em circulação
const API_URL =
  'https://api.bcb.gov.br/dados/serie/bcdata.sgs.1619/dados?formato=json&dataInicial=01/07/1994'

const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro'
]

const monthSelect = document.querySelector('#month')
const yearSelect = document.querySelector('#year')
const output = document.querySelector('output')
const retryButton = document.querySelector('#retry')

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
})

let salaries = []

const fetchSalaries = async () => {
  const response = await fetch(API_URL)

  if (!response.ok) throw new Error(`Erro ${response.status}`)

  const data = await response.json()

  // As datas chegam no formato dd/mm/aaaa
  return data.map(({ data: date, valor }) => {
    const [, month, year] = date.split('/').map(Number)

    return { month, year, value: Number(valor) }
  })
}

const showYears = () => {
  const years = [...new Set(salaries.map(({ year }) => year))].reverse()

  yearSelect.replaceChildren(...years.map((year) => new Option(year, year)))
}

// Mostra só os meses que têm dados no ano escolhido
const showMonths = (selectedMonth) => {
  const months = salaries
    .filter(({ year }) => year === Number(yearSelect.value))
    .map(({ month }) => month)

  const month = months.includes(selectedMonth) ? selectedMonth : months.at(-1)

  monthSelect.replaceChildren(
    ...months.map((number) => new Option(MONTHS[number - 1], number))
  )
  monthSelect.value = month
}

const showSalary = () => {
  const { value } = salaries.find(
    ({ month, year }) =>
      month === Number(monthSelect.value) && year === Number(yearSelect.value)
  )

  output.textContent = currency.format(value)
}

const init = async () => {
  delete output.dataset.error
  output.textContent = 'Carregando...'
  retryButton.hidden = true

  try {
    salaries = await fetchSalaries()

    // Começa no mês mais recente publicado
    const { month } = salaries.at(-1)

    showYears()
    showMonths(month)
    showSalary()
    monthSelect.disabled = false
    yearSelect.disabled = false
  } catch (error) {
    console.error(error)
    output.dataset.error = ''
    output.textContent = 'Não foi possível carregar os dados.'
    retryButton.hidden = false
  }
}

monthSelect.addEventListener('change', showSalary)

yearSelect.addEventListener('change', () => {
  showMonths(Number(monthSelect.value))
  showSalary()
})

retryButton.addEventListener('click', init)

init()
