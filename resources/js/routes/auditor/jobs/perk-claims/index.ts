import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\AuditorPerkClaimController::decide
* @see app/Http/Controllers/AuditorPerkClaimController.php:22
* @route '/auditor/jobs/{assignment}/perk-claims/{claim}/decide'
*/
export const decide = (args: { assignment: string | number, claim: string | number } | [assignment: string | number, claim: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: decide.url(args, options),
    method: 'post',
})

decide.definition = {
    methods: ["post"],
    url: '/auditor/jobs/{assignment}/perk-claims/{claim}/decide',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AuditorPerkClaimController::decide
* @see app/Http/Controllers/AuditorPerkClaimController.php:22
* @route '/auditor/jobs/{assignment}/perk-claims/{claim}/decide'
*/
decide.url = (args: { assignment: string | number, claim: string | number } | [assignment: string | number, claim: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            assignment: args[0],
            claim: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        assignment: args.assignment,
        claim: args.claim,
    }

    return decide.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace('{claim}', parsedArgs.claim.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditorPerkClaimController::decide
* @see app/Http/Controllers/AuditorPerkClaimController.php:22
* @route '/auditor/jobs/{assignment}/perk-claims/{claim}/decide'
*/
decide.post = (args: { assignment: string | number, claim: string | number } | [assignment: string | number, claim: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: decide.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorPerkClaimController::decide
* @see app/Http/Controllers/AuditorPerkClaimController.php:22
* @route '/auditor/jobs/{assignment}/perk-claims/{claim}/decide'
*/
const decideForm = (args: { assignment: string | number, claim: string | number } | [assignment: string | number, claim: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: decide.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorPerkClaimController::decide
* @see app/Http/Controllers/AuditorPerkClaimController.php:22
* @route '/auditor/jobs/{assignment}/perk-claims/{claim}/decide'
*/
decideForm.post = (args: { assignment: string | number, claim: string | number } | [assignment: string | number, claim: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: decide.url(args, options),
    method: 'post',
})

decide.form = decideForm

const perkClaims = {
    decide: Object.assign(decide, decide),
}

export default perkClaims