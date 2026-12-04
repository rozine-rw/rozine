import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\AuditorFlashVisitController::step
* @see app/Http/Controllers/AuditorFlashVisitController.php:29
* @route '/auditor/jobs/{assignment}/visit'
*/
export const step = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: step.url(args, options),
    method: 'post',
})

step.definition = {
    methods: ["post"],
    url: '/auditor/jobs/{assignment}/visit',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::step
* @see app/Http/Controllers/AuditorFlashVisitController.php:29
* @route '/auditor/jobs/{assignment}/visit'
*/
step.url = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { assignment: args }
    }

    if (Array.isArray(args)) {
        args = {
            assignment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        assignment: args.assignment,
    }

    return step.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::step
* @see app/Http/Controllers/AuditorFlashVisitController.php:29
* @route '/auditor/jobs/{assignment}/visit'
*/
step.post = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: step.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::step
* @see app/Http/Controllers/AuditorFlashVisitController.php:29
* @route '/auditor/jobs/{assignment}/visit'
*/
const stepForm = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: step.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::step
* @see app/Http/Controllers/AuditorFlashVisitController.php:29
* @route '/auditor/jobs/{assignment}/visit'
*/
stepForm.post = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: step.url(args, options),
    method: 'post',
})

step.form = stepForm

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::photo
* @see app/Http/Controllers/AuditorFlashVisitController.php:38
* @route '/auditor/jobs/{assignment}/visit/photos'
*/
export const photo = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: photo.url(args, options),
    method: 'post',
})

photo.definition = {
    methods: ["post"],
    url: '/auditor/jobs/{assignment}/visit/photos',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::photo
* @see app/Http/Controllers/AuditorFlashVisitController.php:38
* @route '/auditor/jobs/{assignment}/visit/photos'
*/
photo.url = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { assignment: args }
    }

    if (Array.isArray(args)) {
        args = {
            assignment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        assignment: args.assignment,
    }

    return photo.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::photo
* @see app/Http/Controllers/AuditorFlashVisitController.php:38
* @route '/auditor/jobs/{assignment}/visit/photos'
*/
photo.post = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: photo.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::photo
* @see app/Http/Controllers/AuditorFlashVisitController.php:38
* @route '/auditor/jobs/{assignment}/visit/photos'
*/
const photoForm = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: photo.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::photo
* @see app/Http/Controllers/AuditorFlashVisitController.php:38
* @route '/auditor/jobs/{assignment}/visit/photos'
*/
photoForm.post = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: photo.url(args, options),
    method: 'post',
})

photo.form = photoForm

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::showPhoto
* @see app/Http/Controllers/AuditorFlashVisitController.php:50
* @route '/auditor/jobs/{assignment}/visit/photos/{photo}'
*/
export const showPhoto = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showPhoto.url(args, options),
    method: 'get',
})

showPhoto.definition = {
    methods: ["get","head"],
    url: '/auditor/jobs/{assignment}/visit/photos/{photo}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::showPhoto
* @see app/Http/Controllers/AuditorFlashVisitController.php:50
* @route '/auditor/jobs/{assignment}/visit/photos/{photo}'
*/
showPhoto.url = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            assignment: args[0],
            photo: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        assignment: args.assignment,
        photo: args.photo,
    }

    return showPhoto.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace('{photo}', parsedArgs.photo.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::showPhoto
* @see app/Http/Controllers/AuditorFlashVisitController.php:50
* @route '/auditor/jobs/{assignment}/visit/photos/{photo}'
*/
showPhoto.get = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showPhoto.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::showPhoto
* @see app/Http/Controllers/AuditorFlashVisitController.php:50
* @route '/auditor/jobs/{assignment}/visit/photos/{photo}'
*/
showPhoto.head = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showPhoto.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::showPhoto
* @see app/Http/Controllers/AuditorFlashVisitController.php:50
* @route '/auditor/jobs/{assignment}/visit/photos/{photo}'
*/
const showPhotoForm = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: showPhoto.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::showPhoto
* @see app/Http/Controllers/AuditorFlashVisitController.php:50
* @route '/auditor/jobs/{assignment}/visit/photos/{photo}'
*/
showPhotoForm.get = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: showPhoto.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::showPhoto
* @see app/Http/Controllers/AuditorFlashVisitController.php:50
* @route '/auditor/jobs/{assignment}/visit/photos/{photo}'
*/
showPhotoForm.head = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: showPhoto.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

showPhoto.form = showPhotoForm

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::staffPhoto
* @see app/Http/Controllers/AuditorFlashVisitController.php:57
* @route '/admin/audit-assignments/{assignment}/visit/photos/{photo}'
*/
export const staffPhoto = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: staffPhoto.url(args, options),
    method: 'get',
})

staffPhoto.definition = {
    methods: ["get","head"],
    url: '/admin/audit-assignments/{assignment}/visit/photos/{photo}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::staffPhoto
* @see app/Http/Controllers/AuditorFlashVisitController.php:57
* @route '/admin/audit-assignments/{assignment}/visit/photos/{photo}'
*/
staffPhoto.url = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            assignment: args[0],
            photo: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        assignment: args.assignment,
        photo: args.photo,
    }

    return staffPhoto.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace('{photo}', parsedArgs.photo.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::staffPhoto
* @see app/Http/Controllers/AuditorFlashVisitController.php:57
* @route '/admin/audit-assignments/{assignment}/visit/photos/{photo}'
*/
staffPhoto.get = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: staffPhoto.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::staffPhoto
* @see app/Http/Controllers/AuditorFlashVisitController.php:57
* @route '/admin/audit-assignments/{assignment}/visit/photos/{photo}'
*/
staffPhoto.head = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: staffPhoto.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::staffPhoto
* @see app/Http/Controllers/AuditorFlashVisitController.php:57
* @route '/admin/audit-assignments/{assignment}/visit/photos/{photo}'
*/
const staffPhotoForm = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: staffPhoto.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::staffPhoto
* @see app/Http/Controllers/AuditorFlashVisitController.php:57
* @route '/admin/audit-assignments/{assignment}/visit/photos/{photo}'
*/
staffPhotoForm.get = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: staffPhoto.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::staffPhoto
* @see app/Http/Controllers/AuditorFlashVisitController.php:57
* @route '/admin/audit-assignments/{assignment}/visit/photos/{photo}'
*/
staffPhotoForm.head = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: staffPhoto.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

staffPhoto.form = staffPhotoForm

const AuditorFlashVisitController = { step, photo, showPhoto, staffPhoto }

export default AuditorFlashVisitController