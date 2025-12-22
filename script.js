const APIkey = "3f4e512f9207960a8997f308131ae3b8"
const input = document.querySelector('.inputCidade')
const btnBuscar = document.querySelector('.btnBuscar')
const msnErro = document.querySelector('.msnErro')
const infoCidade = document.querySelector('.infoCidade')
const infoGraus = document.querySelector('.infoGraus')
const descricaoClima = document.querySelector('.descricaoClima')
const iconeClima = document.querySelector('.iconeClima')
const lista = document.querySelector('.lista')

btnBuscar.addEventListener('click', buscar)

async function buscar(){
    let validado = validar()
    if(!validado){
        msnErro.textContent = 'Preencha o campo corretamente'
        return
    }

    let formatado = formatar()
    limpar()

     buscarId(formatado)
    
     
    
    
    
}

function formatar(){
    let inputValue = input.value.trim()
    let minuscula = inputValue.toLowerCase()
    let formatado = minuscula.split(' ').map(elemento =>{
        return elemento.charAt(0).toUpperCase() + elemento.slice(1)
    }).join(' ').normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    return formatado

}

function validar(){
    let formatado = formatar()
    if(formatado === "" || !isNaN(formatado)){
        return false
    }else{
        return true
    }
}

function limpar(){
    msnErro.textContent = ''
    input.value = ''
}



async function buscarId(cidade) {
    lista.innerHTML = ''
    limpaDados()
    const resposta = await fetch ('./city.list.json')
    const dados = await resposta.json()

    let brasileiras = dados.filter(elemento => elemento.country === "BR")

     let semAscento = brasileiras.map(elemento =>{
         let sem = elemento.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
         let formata = sem.split(' ').map(elemento =>{
            return elemento.charAt(0).toUpperCase() + elemento.slice(1)
         }).join(' ')
         
        return {
            id: elemento.id,
            nome: formata,
            pais: elemento.country,
            lat: elemento.coord.lat,
            lon: elemento.coord.lon
        }
    })
    
    let objetoCidade = semAscento.filter(id => {
        return id.nome === cidade 
    })

    
    let semDuplicadas = limparCidadesDuplicadas(objetoCidade)
    

    if(semDuplicadas.length === 0){
        msnErro.textContent = 'Cidade não encontrada'
        return
    }
    limpar()

    if(semDuplicadas.length === 1){
        let id = semDuplicadas[0].id 
        buscarCidade(id)
        return
    }


    
    
    semDuplicadas.forEach(elemento =>{
        let item = document.createElement('li')
        item.classList.add('itemBuscar')
        item.dataset.idCity = elemento.id
        let spanItem = document.createElement('span')
        item.textContent = `${elemento.nome}, `
        spanItem.textContent = elemento.pais
        
        item.addEventListener('click', () =>{
            lista.innerHTML = ''
            limpaDados()
            let cityId = Number(item.dataset.idCity)
            
            let cidadeEncontrada = semDuplicadas.find(elemento =>{
                return elemento.id === cityId
                
            })
            
            let idCidadeEncontrada = cidadeEncontrada.id
            console.log(idCidadeEncontrada)
            buscarCidade(idCidadeEncontrada)
        })
        
        
        item.appendChild(spanItem)
        lista.appendChild(item)
    });


    
}


async function buscarCidade(id){
    const urlPrincipal = `https://api.openweathermap.org/data/2.5/weather?id=${id}&appid=${APIkey}&units=metric&lang=pt_br`


    const resposta = await fetch(urlPrincipal)
    const dados = await resposta.json()
    const processados = processarDados(dados)

    
    
    renderizarDados(processados)
}

 function processarDados(dados){
    return {
        cidade: dados.name,
        pais: dados.sys.country,
        temperatura: `${dados.main.temp.toFixed(0)}°C`,
        descricao: dados.weather[0].description,
        icone: dados.weather[0].icon
    }

} 

function renderizarDados(dados){
    const urlIcone = `https://openweathermap.org/img/wn/${dados.icone}@2x.png`

    infoCidade.innerHTML = dados.cidade
    infoGraus.textContent = dados.temperatura
    descricaoClima.textContent = dados.descricao
    iconeClima.src = urlIcone
}

function limpaDados(){
    infoCidade.innerHTML = ''
    infoGraus.textContent = ''
    descricaoClima.textContent = ''
    iconeClima.src = ''
    
}

function limparCidadesDuplicadas(dados){
    const cidades = new Map()

    

        dados.forEach(elemento =>{
        let idFixed = elemento.id
        let id = idFixed.toString().split('')
        let idFinal = id.slice(0,4).join('')
        let latFixed = elemento.lat.toFixed(0)
        let lonFixed = elemento.lon.toFixed(0)
        let nomeElemento = elemento.nome 
        console.log(idFinal)
       

        cidades.set(idFinal, {id: elemento.id, nome: nomeElemento, pais: elemento.pais, lat: latFixed, lon: lonFixed})    
    })
    const listaCidades = Array.from(cidades.values())
    console.log(listaCidades)
    return listaCidades
}


    
