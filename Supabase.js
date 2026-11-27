import 'react-native-url-polyfill/auto'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://hyndfemomtmmdrshjjib.supabase.co'
const supabaseKey = 'sb_publishable_j5St0ZAtpuKpd01fv-LzYw_4C8WJhpz'

export const supabase = createClient(supabaseUrl, supabaseKey)

supabase
    .from('tb_categorias')
    .select('*')
    .limit(5)
    .then(({ data, error }) => {
        if (error) {
            console.log('Erro na conexão:', error.message)
        } else {
            console.log('Conexão realizada!')
            console.log('Categorias:', data)
        }
    })