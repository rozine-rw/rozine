import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\BusinessPerkCounterController::answer
* @see app/Http/Controllers/BusinessPerkCounterController.php:52
* @route '/business/{business}/perks/claims/{claim}/answer'
*/
export const answer = (args: { business: string | number, claim: string | number } | [business: string | number, claim: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: answer.url(args, options),
    method: 'post',
})

answer.definition = {
    methods: ["post"],
    url: '/business/{business}/perks/claims/{claim}/answer',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::answer
* @see app/Http/Controllers/BusinessPerkCounterController.php:52
* @route '/business/{business}/perks/claims/{claim}/answer'
*/
answer.url = (args: { business: string | number, claim: string | number } | [business: string | number, claim: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            business: args[0],
            claim: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
        claim: args.claim,
    }

    return answer.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace('{claim}', parsedArgs.claim.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::answer
* @see app/Http/Controllers/BusinessPerkCounterController.php:52
* @route '/business/{business}/perks/claims/{claim}/answer'
*/
answer.post = (args: { business: string | number, claim: string | number } | [business: string | number, claim: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: answer.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::answer
* @see app/Http/Controllers/BusinessPerkCounterController.php:52
* @route '/business/{business}/perks/claims/{claim}/answer'
*/
const answerForm = (args: { business: string | number, claim: string | number } | [business: string | number, claim: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: answer.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::answer
* @see app/Http/Controllers/BusinessPerkCounterController.php:52
* @route '/business/{business}/perks/claims/{claim}/answer'
*/
answerForm.post = (args: { business: string | number, claim: string | number } | [business: string | number, claim: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: answer.url(args, options),
    method: 'post',
})

answer.form = answerForm

const claims = {
    answer: Object.assign(answer, answer),
}

export default claims