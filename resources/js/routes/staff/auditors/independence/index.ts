import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::rule
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:140
* @route '/admin/auditors/{auditor}/independence/{business}'
*/
export const rule = (args: { auditor: string | number, business: string | number } | [auditor: string | number, business: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: rule.url(args, options),
    method: 'post',
})

rule.definition = {
    methods: ["post"],
    url: '/admin/auditors/{auditor}/independence/{business}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::rule
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:140
* @route '/admin/auditors/{auditor}/independence/{business}'
*/
rule.url = (args: { auditor: string | number, business: string | number } | [auditor: string | number, business: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            auditor: args[0],
            business: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        auditor: args.auditor,
        business: args.business,
    }

    return rule.definition.url
            .replace('{auditor}', parsedArgs.auditor.toString())
            .replace('{business}', parsedArgs.business.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::rule
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:140
* @route '/admin/auditors/{auditor}/independence/{business}'
*/
rule.post = (args: { auditor: string | number, business: string | number } | [auditor: string | number, business: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: rule.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::rule
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:140
* @route '/admin/auditors/{auditor}/independence/{business}'
*/
const ruleForm = (args: { auditor: string | number, business: string | number } | [auditor: string | number, business: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: rule.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffAuditorDirectoryController::rule
* @see app/Http/Controllers/StaffAuditorDirectoryController.php:140
* @route '/admin/auditors/{auditor}/independence/{business}'
*/
ruleForm.post = (args: { auditor: string | number, business: string | number } | [auditor: string | number, business: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: rule.url(args, options),
    method: 'post',
})

rule.form = ruleForm

const independence = {
    rule: Object.assign(rule, rule),
}

export default independence