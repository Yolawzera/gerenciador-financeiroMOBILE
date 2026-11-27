import React, { createContext, useState, useEffect } from 'react'
import { supabase } from './Supabase'

export const FinanceiroContext = createContext()

export function FinanceiroProvider({ children }) {

    const [movimentacoes, setMovimentacoes] = useState([])
    const [categorias, setCategorias] = useState([])

    async function carregarDados() {
        const { data: usuarioAuth, error: erroAuth } = await supabase.auth.getUser()

        if (erroAuth || !usuarioAuth.user) {
            setMovimentacoes([])
            setCategorias([])
            return
        }

        const { data: usuario, error: erroUsuario } = await supabase
            .from('tb_usuarios')
            .select('cd_usuario')
            .eq('auth_user_id', usuarioAuth.user.id)
            .maybeSingle()

        if (erroUsuario || !usuario) {
            console.log('Erro ao buscar usuário:', erroUsuario?.message)
            return
        }

        const { data: dadosCategorias, error: erroCategorias } = await supabase
            .from('tb_categorias')
            .select('cd_categoria, nm_categoria, tp_categoria, id_usuario')

        if (erroCategorias) {
            console.log('Erro ao buscar categorias:', erroCategorias.message)
            return
        }

        const listaCategorias = dadosCategorias.map(item => ({
            id: item.cd_categoria,
            nome: item.nm_categoria,
            tipo: item.tp_categoria === 'entrada' ? 'Entrada' : 'Saída'
        }))

        setCategorias(listaCategorias)

        const { data: dadosMovimentacoes, error: erroMovimentacoes } = await supabase
            .from('tb_movimentacoes')
            .select('*, tb_categorias(nm_categoria)')
            .eq('id_usuario', usuario.cd_usuario)
            .order('dt_movimentacao', { ascending: false })

        if (erroMovimentacoes) {
            console.log('Erro ao buscar movimentações:', erroMovimentacoes.message)
            return
        }

        const listaMovimentacoes = dadosMovimentacoes.map(item => {
            const partesData = String(item.dt_movimentacao).split('T')[0].split('-')

            return {
                id: item.cd_movimentacao,
                descricao: item.ds_descricao,
                valor: Number(item.vl_valor),
                tipo: item.tp_movimentacao === 'entrada' ? 'Entrada' : 'Saída',
                categoria: item.tb_categorias?.nm_categoria || 'Categoria',
                categoriaId: item.id_categoria,
                metodoPagamento: item.ds_metodo_pagamento,
                data: partesData[2] + '/' + partesData[1] + '/' + partesData[0]
            }
        })

        setMovimentacoes(listaMovimentacoes)
    }

    useEffect(() => {
        async function iniciar() {
            const { data } = await supabase.auth.getSession()

            if (data.session) {
                carregarDados()
            }
        }

        iniciar()

        const { data: listener } = supabase.auth.onAuthStateChange(
            (evento, session) => {
                if (evento === 'SIGNED_IN' && session) {
                    Promise.resolve().then(() => carregarDados())
                }

                if (evento === 'SIGNED_OUT') {
                    setMovimentacoes([])
                    setCategorias([])
                }
            }
        )

        return () => {
            listener.subscription.unsubscribe()
        }
    }, [])

    async function adicionarMovimentacao(dados) {
        const { data: usuarioAuth, error: erroAuth } = await supabase.auth.getUser()

        if (erroAuth || !usuarioAuth.user) {
            console.log('Usuário não autenticado.')
            return false
        }

        const { data: usuario, error: erroUsuario } = await supabase
            .from('tb_usuarios')
            .select('cd_usuario')
            .eq('auth_user_id', usuarioAuth.user.id)
            .maybeSingle()

        if (erroUsuario || !usuario) {
            console.log('Erro ao buscar usuário:', erroUsuario?.message)
            return false
        }

        const partesData = dados.data.split('/')

        const dataBanco = partesData[2] + '-' + partesData[1] + '-' + partesData[0]

        let tipoBanco = 'saida'

        if (dados.tipo === 'Entrada') {
            tipoBanco = 'entrada'
        }

        const { error } = await supabase
            .from('tb_movimentacoes')
            .insert([{
                id_usuario: usuario.cd_usuario,
                id_categoria: dados.categoria,
                ds_descricao: dados.descricao,
                vl_valor: dados.valor,
                tp_movimentacao: tipoBanco,
                ds_metodo_pagamento: dados.metodoPagamento,
                dt_movimentacao: dataBanco
            }])

        if (error) {
            console.log('Erro ao cadastrar movimentação:', error.message)
            return false
        }

        await carregarDados()
        return true
    }

    async function excluirMovimentacao(id) {
        const { error } = await supabase
            .from('tb_movimentacoes')
            .delete()
            .eq('cd_movimentacao', id)

        if (error) {
            console.log('Erro ao excluir movimentação:', error.message)
            return false
        }

        await carregarDados()
        return true
    }

    function adicionarCategoria(nome, tipo) {
        const novaCategoria = {
            id: Date.now(),
            nome: nome,
            tipo: tipo
        }

        setCategorias([...categorias, novaCategoria])
    }

    function excluirCategoria(id) {
        const novaLista = categorias.filter(item => item.id !== id)
        setCategorias(novaLista)
    }

    let entradas = 0
    let saidas = 0

    movimentacoes.forEach(item => {
        if (item.tipo === 'Entrada') {
            entradas = entradas + Number(item.valor)
        } else {
            saidas = saidas + Number(item.valor)
        }
    })

    const saldo = entradas - saidas

    return (
        <FinanceiroContext.Provider value={{
            movimentacoes,
            categorias,
            entradas,
            saidas,
            saldo,
            carregarDados,
            adicionarMovimentacao,
            excluirMovimentacao,
            adicionarCategoria,
            excluirCategoria
        }}>
            {children}
        </FinanceiroContext.Provider>
    )
}