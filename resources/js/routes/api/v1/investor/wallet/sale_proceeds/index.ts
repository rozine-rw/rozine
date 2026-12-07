import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Http\Controllers\InvestorWalletController::move
* @see app/Http/Controllers/InvestorWalletController.php:80
* @route '/api/v1/investor/wallet/sale-proceeds/transfers'
*/
export const move = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: move.url(options),
    method: 'post',
})

move.definition = {
    methods: ["post"],
    url: '/api/v1/investor/wallet/sale-proceeds/transfers',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorWalletController::move
* @see app/Http/Controllers/InvestorWalletController.php:80
* @route '/api/v1/investor/wallet/sale-proceeds/transfers'
*/
move.url = (options?: RouteQueryOptions) => {
    return move.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorWalletController::move
* @see app/Http/Controllers/InvestorWalletController.php:80
* @route '/api/v1/investor/wallet/sale-proceeds/transfers'
*/
move.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: move.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::move
* @see app/Http/Controllers/InvestorWalletController.php:80
* @route '/api/v1/investor/wallet/sale-proceeds/transfers'
*/
const moveForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: move.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::move
* @see app/Http/Controllers/InvestorWalletController.php:80
* @route '/api/v1/investor/wallet/sale-proceeds/transfers'
*/
moveForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: move.url(options),
    method: 'post',
})

move.form = moveForm

const sale_proceeds = {
    move: Object.assign(move, move),
}

export default sale_proceeds